import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as mongoose from 'mongoose';

import { Campaign } from './campaign.model';
import { RetellApiService } from '../retell/retell-api.service';

export interface CreateCampaignRequest {
  name: string;
  agentId: string;
  fromNumber: string;
  description?: string;
}

export interface UpdateCampaignRequest {
  name?: string;
  agentId?: string;
  fromNumber?: string;
  description?: string;
  status?: 'draft' | 'active' | 'paused' | 'completed';
}

@Injectable()
export class CampaignsService {
  constructor(
    @InjectModel('Campaign') private readonly campaignModel: Model<Campaign>,
    private readonly retellApiService: RetellApiService,
  ) {}

  async create(
    owner: mongoose.Types.ObjectId,
    campaignData: CreateCampaignRequest,
  ): Promise<Campaign> {
    const newCampaign = new this.campaignModel({
      ...campaignData,
      owner,
    });

    return await newCampaign.save();
  }

  async findByUser(
    owner: mongoose.Types.ObjectId,
    apiKey?: string,
  ): Promise<any[]> {
    const campaigns = await this.campaignModel
      .find({ owner })
      .sort({ createdAt: -1 })
      .exec();

    if (!apiKey) {
      return campaigns.map((campaign) => campaign.toObject());
    }

    const campaignsWithAgentName = await Promise.all(
      campaigns.map(async (campaign) => {
        let agentName = null;
        try {
          const agent = await this.retellApiService.getAgent(
            apiKey,
            campaign.agentId,
          );
          agentName = agent.agent_name;
        } catch (error) {
          console.error(
            `Error fetching agent ${campaign.agentId}:`,
            error.message,
          );
        }

        return {
          ...campaign.toObject(),
          agentName,
        };
      }),
    );

    return campaignsWithAgentName;
  }

  async findById(
    campaignId: mongoose.Types.ObjectId,
  ): Promise<Campaign | null> {
    return this.campaignModel.findById(campaignId).exec();
  }

  async update(
    campaignId: mongoose.Types.ObjectId,
    owner: mongoose.Types.ObjectId,
    updateData: UpdateCampaignRequest,
  ): Promise<Campaign | null> {
    return this.campaignModel
      .findOneAndUpdate({ _id: campaignId, owner }, updateData, { new: true })
      .exec();
  }

  async countByUser(owner: mongoose.Types.ObjectId): Promise<number> {
    return this.campaignModel.countDocuments({ owner }).exec();
  }
}
