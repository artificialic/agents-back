import { Injectable } from '@nestjs/common';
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
  ): Promise<CampaignCall[]> {
    return this.campaignCallModel
      .find({ campaignId })
      .sort({ createdAt: -1 })
      .exec();
  }

  async processCallsForCampaign(
    campaignId: mongoose.Types.ObjectId,
    apiKey: string,
    userId?: mongoose.Types.ObjectId,
  ): Promise<{ processed: number; errors: number; results: any[] }> {
    const campaign = await this.campaignsService.findById(campaignId);
    if (!campaign) {
      throw new Error('Campaign not found');
    }

    const pendingCalls = await this.campaignCallModel
      .find({ campaignId, status: 'pending' })
      .exec();

    let processed = 0;
    let errors = 0;
    const results: any[] = [];

    for (const call of pendingCalls) {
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
          status: 'done',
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

        results.push({
          campaignCallId: call._id,
          status: 'error',
          error: error.message,
          toNumber: call.toNumber,
        });

        errors++;
      }
    }

    return { processed, errors, results };
  }

  async updateCallDetails(
    callId: mongoose.Types.ObjectId,
    updateData: {
      cost: number;
      status: 'done' | 'failed';
      callAnalysis?: object;
    },
  ): Promise<CampaignCall | null> {
    const dataToUpdate: {
      cost: number;
      status: 'done' | 'failed';
      processedAt: Date;
      callAnalysis?: object;
    } = {
      cost: updateData.cost,
      status: updateData.status,
      processedAt: new Date(),
    };

    if (updateData.callAnalysis) {
      dataToUpdate.callAnalysis = updateData.callAnalysis;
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
