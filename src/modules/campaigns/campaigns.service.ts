import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as mongoose from 'mongoose';

import { Campaign } from './campaign.model';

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

  async findByUser(owner: mongoose.Types.ObjectId): Promise<Campaign[]> {
    return this.campaignModel.find({ owner }).sort({ createdAt: -1 }).exec();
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
