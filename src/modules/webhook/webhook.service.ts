import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as mongoose from 'mongoose';
import { CampaignCall } from '../campaign-calls/campaign-call.model';

export interface WebhookEvent {
  event: 'call_started' | 'call_ended' | 'call_analyzed';
  call: {
    call_id: string;
    [key: string]: any;
  };
}

@Injectable()
export class WebhookService {
  private readonly logger = new Logger(WebhookService.name);

  constructor(
    @InjectModel('CampaignCall')
    private readonly campaignCallModel: Model<CampaignCall>,
  ) {}

  async handleWebhookEvent(webhookData: WebhookEvent): Promise<void> {
    const { event, call } = webhookData;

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

  private async handleCallStarted(call: any): Promise<void> {
    this.logger.debug(`Processing call_started for ${call.call_id}`, call);
  }

  private async handleCallEnded(call: any): Promise<void> {
    try {
      const { metadata, call_cost, call_analysis, duration_ms } = call;

      if (!metadata?.callId) {
        this.logger.warn(
          `No callId found in metadata for call ${call.call_id}`,
        );
        return;
      }

      const campaignCallId = new mongoose.Types.ObjectId(metadata.callId);
      const updateData = {
        status: call_analysis?.call_successful ? 'done' : 'failed',
        cost: call_cost?.combined_cost || 0,
        processedAt: new Date(),
      };

      const updatedCall = await this.campaignCallModel.findByIdAndUpdate(
        campaignCallId,
        updateData,
        { new: true },
      );

      if (updatedCall) {
        this.logger.log(
          `Updated campaign call ${metadata.callId} with status: ${updateData.status}, cost: ${updateData.cost}`,
        );
      } else {
        this.logger.warn(
          `Campaign call not found for callId: ${metadata.callId}`,
        );
      }
    } catch (error) {
      this.logger.error(
        `Error updating campaign call: ${error.message}`,
        error,
      );
    }
  }

  private async handleCallAnalyzed(call: any): Promise<void> {
    this.logger.debug(`Processing call_analyzed for ${call.call_id}`, call);
  }
}
