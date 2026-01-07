import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as mongoose from 'mongoose';

import { CampaignCall } from './campaign-call.model';
import { RetellService } from './retell.service';
import { CampaignsService } from '../campaigns/campaigns.service';
import { RetellApiService } from '../retell/retell-api.service';

export interface ContactData {
  toNumber: string;
  dynamicVariables?: object;
}

export interface AddContactsRequest {
  contacts: ContactData[];
}

@Injectable()
export class CampaignCallsService {
  constructor(
    @InjectModel('CampaignCall')
    private readonly campaignCallModel: Model<CampaignCall>,
    private readonly retellService: RetellService,
    private readonly retellApiService: RetellApiService,
    private readonly campaignsService: CampaignsService,
  ) {}

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async addContactsToCampaign(
    campaignId: mongoose.Types.ObjectId,
    contactsData: ContactData[],
  ): Promise<CampaignCall[]> {
    const callsToCreate = contactsData.map((contact) => ({
      campaignId,
      toNumber: contact.toNumber,
      dynamicVariables: contact.dynamicVariables,
      status: 'pending' as const,
    }));

    return await this.campaignCallModel.insertMany(callsToCreate);
  }

  async findByCampaign(
    campaignId: mongoose.Types.ObjectId,
    callStatus?: string,
  ): Promise<CampaignCall[]> {
    const filter: any = { campaignId };

    if (callStatus) {
      if (callStatus === 'pending' || callStatus === 'working') {
        filter.status = callStatus;
      } else {
        filter.callStatus = callStatus;
      }
    }
    return this.campaignCallModel.find(filter).sort({ createdAt: -1 }).exec();
  }

  async exportContactsToCSV(
    campaignId: mongoose.Types.ObjectId,
  ): Promise<string> {
    const calls = await this.campaignCallModel
      .find({ campaignId })
      .sort({ createdAt: -1 })
      .exec();

    const headers = [
      'Número de Teléfono',
      'Estado',
      'ID de Llamada',
      'Fecha de Creación',
      'Procesado',
      'Costo',
      'Variables Dinámicas',
    ];

    const csvRows = [headers.join(',')];

    for (const call of calls) {
      const row = [
        call.toNumber || '',
        call.status || '',
        call.callId || '',
        call.createdAt ? call.createdAt.toISOString() : '',
        call.processedAt ? call.processedAt.toISOString() : '',
        call.cost !== undefined ? call.cost.toString() : '',
        call.dynamicVariables
          ? `"${JSON.stringify(call.dynamicVariables).replace(/"/g, '""')}"`
          : '',
      ];

      csvRows.push(row.join(','));
    }

    return csvRows.join('\n');
  }

  async processCallsForCampaign(
    campaignId: mongoose.Types.ObjectId,
    apiKey: string,
    userId?: mongoose.Types.ObjectId,
    batchSize: number = 10,
    batchDelayMs: number = 1000,
  ): Promise<{ processed: number; errors: number; results: any[] }> {
    const campaign = await this.campaignsService.findById(campaignId);
    if (!campaign) {
      throw new NotFoundException('Campaña no encontrada');
    }

    const pendingCalls = await this.campaignCallModel
      .find({ campaignId, status: 'pending' })
      .exec();

    let processed = 0;
    let errors = 0;
    const results: any[] = [];

    for (let i = 0; i < pendingCalls.length; i += batchSize) {
      const batch = pendingCalls.slice(i, i + batchSize);

      for (const call of batch) {
        try {
          await this.campaignCallModel.findByIdAndUpdate(call._id, {
            status: 'working',
          });
          const agent = await this.retellApiService.getAgent(
            apiKey,
            campaign.agentId,
          );
          const version = agent.version;

          const retellResponse = await this.retellService.createPhoneCall(
            apiKey,
            {
              from_number: campaign.fromNumber,
              to_number: call.toNumber,
              override_agent_id: campaign.agentId,
              override_agent_version: version ?? 0,
              metadata: {
                campaignId: campaignId.toString(),
                callId: call._id.toString(),
                userId: userId ? userId.toString() : undefined,
              },
              retell_llm_dynamic_variables: call.dynamicVariables,
            },
          );

          await this.campaignCallModel.findByIdAndUpdate(call._id, {
            status: 'working',
            callId: retellResponse.call_id,
            processedAt: new Date(),
          });

          results.push({
            campaignCallId: call._id,
            retellCallId: retellResponse.call_id,
            status: 'success',
            toNumber: call.toNumber,
          });

          processed++;
        } catch (error: any) {
          await this.campaignCallModel.findByIdAndUpdate(call._id, {
            status: 'failed',
          });
          console.log('Error processing call:', error);

          results.push({
            campaignCallId: call._id,
            status: 'error',
            error: error.message,
            toNumber: call.toNumber,
          });

          errors++;
        }
      }

      if (i + batchSize < pendingCalls.length) {
        await this.sleep(batchDelayMs);
      }
    }

    return { processed, errors, results };
  }

  async updateCallDetails(
    callId: mongoose.Types.ObjectId,
    updateData: {
      cost?: number;
      status?: 'done' | 'failed';
      callStatus?: string;
      callAnalysis?: object;
      retellWebhookData?: object;
    },
  ): Promise<CampaignCall | null> {
    const dataToUpdate: {
      processedAt: Date;
      cost?: number;
      status?: 'done' | 'failed';
      callStatus?: string;
      callAnalysis?: object;
      retellWebhookData?: object;
    } = {
      processedAt: new Date(),
    };

    if (updateData.cost !== undefined) {
      dataToUpdate.cost = updateData.cost;
    }
    if (updateData.status) {
      dataToUpdate.status = updateData.status;
    }
    if (updateData.callAnalysis) {
      dataToUpdate.callAnalysis = updateData.callAnalysis;
    }
    if (updateData.callStatus) {
      dataToUpdate.callStatus = updateData.callStatus;
    }
    if (updateData.retellWebhookData) {
      dataToUpdate.retellWebhookData = updateData.retellWebhookData;
    }

    return this.campaignCallModel.findByIdAndUpdate(callId, dataToUpdate, {
      new: true,
    });
  }

  async countByOwner(owner: mongoose.Types.ObjectId): Promise<number> {
    const campaigns = await this.campaignsService.findByUser(owner);
    const campaignIds = campaigns.map(
      (campaign) => new mongoose.Types.ObjectId(campaign._id),
    );

    return this.campaignCallModel
      .countDocuments({
        campaignId: { $in: campaignIds },
      })
      .exec();
  }
}
