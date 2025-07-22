import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { User } from './user.model';

@Injectable()
export class UsersService {
  constructor(@InjectModel('User') private readonly userModel: Model<User>) {}

  async addOne(user: Partial<User>) {
    const newUser = new this.userModel({
      email: user.email,
      password: user.password,
    });

    return await newUser.save();
  }

  async createClient(clientData: {
    firstName: string;
    email: string;
    password: string;
    workspaceId: string;
    apiKey?: string;
  }): Promise<User> {
    const existingUser = await this.userModel
      .findOne({ email: clientData.email })
      .exec();
    if (existingUser) {
      throw new Error('Email already exists');
    }

    const newClient = new this.userModel({
      ...clientData,
      role: 'user',
    });

    const savedClient = await newClient.save();
    return this.userModel.findById(savedClient._id).select('-password').exec();
  }

  findOne(email: string): Promise<User | undefined> {
    return this.userModel
      .findOne({
        $or: [{ email }],
      })
      .exec();
  }

  findOneWithoutPassword(email: string): Promise<User | undefined> {
    return this.userModel
      .findOne({
        $or: [{ email }],
      })
      .select('-password')
      .lean()
      .exec();
  }

  async findById(id: string): Promise<User | null> {
    return this.userModel.findById(id).select('-password').lean().exec();
  }

  async findClients(): Promise<User[]> {
    return this.userModel.find({ role: 'user' }).select('-password').exec();
  }

  async updateClient(
    id: string,
    updateData: Partial<User>,
  ): Promise<User | null> {
    return this.userModel
      .findOneAndUpdate({ _id: id, role: 'user' }, updateData, { new: true })
      .select('-password')
      .exec();
  }
}
