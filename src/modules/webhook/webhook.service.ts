import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import * as mongoose from 'mongoose';
import { UsersService } from '../users/users.service';
import { BalanceService } from '../payments/balance.service';
import { CampaignCallsService } from '../campaign-calls/campaign-calls.service';
import { ConfigService } from '../config/config.service';

export interface CallMetadata {
  campaignId: string;
  callId: string;
  userId: string;
}

export interface CallCost {
  combined_cost: number;
}

export interface CallAnalysis {
  call_successful: boolean;
}

export interface WebhookCall {
  call_id: string;
  agent_id?: string;
  metadata?: CallMetadata;
  call_cost?: CallCost;
  call_analysis?: CallAnalysis;
  duration_ms?: number;
  call_status: 'registered' | 'not_connected' | 'ongoing' | 'ended' | 'error';
}

export interface WebhookEvent {
  event: 'call_started' | 'call_ended' | 'call_analyzed';
  call: WebhookCall;
}

@Injectable()
export class WebhookService {
  private readonly logger = new Logger(WebhookService.name);

  constructor(
    private readonly usersService: UsersService,
    private readonly balanceService: BalanceService,
    private readonly campaignCallsService: CampaignCallsService,
    private readonly configService: ConfigService,
    private readonly httpService: HttpService,
  ) {}

  async handleWebhookEvent(
    webhookData: WebhookEvent,
    url?: string,
  ): Promise<void> {
    const { event, call } = webhookData;
    this.logger.log(`Url: ${url}`);

    await this.forwardToCustomWebhook(webhookData);

    switch (event) {
      case 'call_started':
        this.logger.log(`Call started event received: ${call.call_id}`);
        await this.handleCallStarted(call);
        break;

      case 'call_ended':
        this.logger.log(`Call ended event received: ${call.call_id}`);
        await this.handleCallEnded(call);
        break;

      case 'call_analyzed':
        this.logger.log(`Call analyzed event received: ${call.call_id}`);
        await this.handleCallAnalyzed(call);
        break;

      default:
        this.logger.warn(`Received an unknown event: ${event}`);
    }
  }

  private async forwardToCustomWebhook(
    webhookData: WebhookEvent,
  ): Promise<void> {
    try {
      const { call } = webhookData;
      const metadata = call.metadata;
      const agentId = call.agent_id;

      if (!metadata?.userId) {
        this.logger.debug('No userId in metadata for custom webhook forwarding');
        return;
      }

      if (!agentId) {
        this.logger.debug('No agent_id in call for custom webhook forwarding');
        return;
      }

      const originalWebhookKey = `agent_original_webhook_${agentId}`;
      const originalConfig = await this.configService.getConfig(
        metadata.userId,
        originalWebhookKey,
      );

      if (originalConfig?.value?.webhookUrl) {
        this.forwardWebhookAsync(
          originalConfig.value.webhookUrl,
          webhookData,
          call.call_id,
        );
      }

      const customWebhookKey = `agent_webhook_${agentId}`;
      const customConfig = await this.configService.getConfig(
        metadata.userId,
        customWebhookKey,
      );

      if (
        customConfig?.value?.webhookUrl &&
        customConfig.value.webhookUrl !== originalConfig?.value?.webhookUrl
      ) {
        this.forwardWebhookAsync(
          customConfig.value.webhookUrl,
          webhookData,
          call.call_id,
        );
      }
    } catch (error) {
      this.logger.error(
        `Error checking custom webhook: ${error.message}`,
        error,
      );
    }
  }

  private forwardWebhookAsync(
    url: string,
    payload: WebhookEvent,
    callId: string,
  ): void {
    firstValueFrom(
      this.httpService.post(url, payload, {
        timeout: 5000,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    )
      .then(() => {
        this.logger.log(`Successfully forwarded webhook for call ${callId} to ${url}`);
      })
      .catch((error) => {
        this.logger.error(
          `Failed to forward webhook for call ${callId} to ${url}: ${error.message}`,
        );
      });
  }

  private async handleCallStarted(call: WebhookCall): Promise<void> {
    this.logger.debug(`Processing call_started for ${call.call_id}`, call);
  }

  private async handleCallEnded(call: WebhookCall): Promise<void> {
    try {
      const { metadata, call_cost } = call;

      if (!metadata?.userId) {
        this.logger.warn(
          `Missing userId in metadata for call ${call.call_id}`,
        );
        return;
      }

      const userId = metadata.userId;
      const costInUSD = (call_cost?.combined_cost || 0) / 100;

      const user = await this.usersService.findById(userId);
      if (!user) {
        this.logger.warn(`User not found: ${userId}`);
        return;
      }

      const multiplier = user.billingConfig?.multiplier || 1.5;
      const finalCost = costInUSD * multiplier;

      try {
        await this.balanceService.deductBalance(userId, finalCost);
      } catch (balanceError) {
        this.logger.warn(
          `Insufficient balance for user ${userId}, allowing negative balance`,
        );

        const currentBalance = await this.balanceService.getBalance(userId);
        const newBalance = currentBalance.balance - finalCost;
        await this.usersService.updateClient(userId, { balance: newBalance });
      }

      this.logger.log(
        `Deducted $${finalCost} USD from user ${userId} for call ${call.call_id}`,
      );

      if (metadata.callId) {
        const campaignCallId = new mongoose.Types.ObjectId(metadata.callId);
        const callStatus = call.call_status;
        const updatedCall = await this.campaignCallsService.updateCallDetails(
          campaignCallId,
          {
            cost: finalCost,
            callStatus,
            retellWebhookData: call,
          },
        );

        if (updatedCall) {
          this.logger.log(
            `Updated campaign call ${metadata.callId}: ${callStatus}, $${finalCost} USD`,
          );
        } else {
          this.logger.warn(
            `Campaign call not found for callId: ${metadata.callId}`,
          );
        }
      }
    } catch (error) {
      this.logger.error(
        `Error processing call_ended webhook: ${error.message}`,
        error,
      );
    }
  }

  private async handleCallAnalyzed(call: WebhookCall): Promise<void> {
    try {
      const { metadata, call_analysis } = call;

      if (!metadata?.callId) {
        this.logger.warn(`Missing callId in metadata for call ${call.call_id}`);
        return;
      }

      const campaignCallId = new mongoose.Types.ObjectId(metadata.callId);
      const callSuccessful = call_analysis?.call_successful ? 'done' : 'failed';
      const callAnalysisData = call.call_analysis || undefined;

      const updatedCall = await this.campaignCallsService.updateCallDetails(
        campaignCallId,
        {
          status: callSuccessful,
          callAnalysis: callAnalysisData,
          retellWebhookData: call,
        },
      );

      if (updatedCall) {
        this.logger.log(
          `Updated campaign call analysis ${metadata.callId}: ${callSuccessful}`,
        );
      } else {
        this.logger.warn(
          `Campaign call not found for callId: ${metadata.callId}`,
        );
      }
    } catch (error) {
      this.logger.error(
        `Error processing call_analyzed webhook: ${error.message}`,
        error,
      );
    }
  }
}
