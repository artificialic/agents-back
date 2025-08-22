import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as mongoose from 'mongoose';

import { Template } from './template.model';

export interface CreateTemplateRequest {
  name: string;
  agentId: string;
  filePath: string;
}

@Injectable()
export class TemplatesService {
  constructor(
    @InjectModel('Template')
    private readonly templateModel: Model<Template>,
  ) {}

  async create(templateData: CreateTemplateRequest): Promise<Template> {
    const template = new this.templateModel(templateData);
    return await template.save();
  }

  async findByAgentId(agentId: string): Promise<Template[]> {
    return this.templateModel.find({ agentId }).sort({ createdAt: -1 }).exec();
  }

  async findById(
    templateId: mongoose.Types.ObjectId,
  ): Promise<Template | null> {
    return this.templateModel.findById(templateId).exec();
  }

  async findAll(): Promise<Template[]> {
    return this.templateModel.find().sort({ createdAt: -1 }).exec();
  }

  async delete(templateId: mongoose.Types.ObjectId): Promise<boolean> {
    const result = await this.templateModel
      .findByIdAndDelete(templateId)
      .exec();
    return !!result;
  }

  async update(
    templateId: mongoose.Types.ObjectId,
    updateData: Partial<CreateTemplateRequest>,
  ): Promise<Template | null> {
    return this.templateModel
      .findByIdAndUpdate(templateId, updateData, { new: true })
      .exec();
  }
}
