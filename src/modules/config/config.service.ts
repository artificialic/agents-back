import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as mongoose from 'mongoose';
import { Config } from './config.model';

@Injectable()
export class ConfigService {
  constructor(
    @InjectModel('Config') private readonly configModel: Model<Config>,
  ) {}

  async getConfig(
    userId: mongoose.Types.ObjectId | string,
    key: string,
  ): Promise<Config | null> {
    return this.configModel.findOne({ userId, key }).exec();
  }

  async setConfig(
    userId: mongoose.Types.ObjectId | string,
    key: string,
    type: string,
    value: any,
    metadata?: any,
  ): Promise<Config> {
    const existingConfig = await this.configModel.findOne({ userId, key });

    if (existingConfig) {
      existingConfig.type = type;
      existingConfig.value = value;
      if (metadata !== undefined) {
        existingConfig.metadata = metadata;
      }
      return existingConfig.save();
    }

    const newConfig = new this.configModel({
      userId,
      key,
      type,
      value,
      metadata,
    });

    return newConfig.save();
  }

  async deleteConfig(
    userId: mongoose.Types.ObjectId | string,
    key: string,
  ): Promise<boolean> {
    const result = await this.configModel.deleteOne({ userId, key }).exec();
    return result.deletedCount > 0;
  }

  async getConfigsByType(
    userId: mongoose.Types.ObjectId | string,
    type: string,
  ): Promise<Config[]> {
    return this.configModel.find({ userId, type }).exec();
  }

  async getConfigsByPrefix(
    userId: mongoose.Types.ObjectId | string,
    keyPrefix: string,
  ): Promise<Config[]> {
    return this.configModel
      .find({
        userId,
        key: { $regex: `^${keyPrefix}` },
      })
      .exec();
  }
}
