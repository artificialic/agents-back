import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as mongoose from 'mongoose';

import { TransactionHistory } from './transaction-history.model';

export interface CreateTransactionHistoryRequest {
  userId: mongoose.Types.ObjectId;
  wompiTransactionId: string;
  reference: string;
  amountCOP: number;
  amountUSD: number;
  exchangeRate?: number;
  status?: 'pending' | 'completed' | 'failed';
  type?: 'recharge';
  paymentMethod?: string;
  wompiResponse?: any;
}

@Injectable()
export class TransactionHistoryService {
  constructor(
    @InjectModel('TransactionHistory')
    private readonly transactionHistoryModel: Model<TransactionHistory>,
  ) {}

  async create(
    transactionData: CreateTransactionHistoryRequest,
  ): Promise<TransactionHistory> {
    const newTransaction = new this.transactionHistoryModel({
      ...transactionData,
      exchangeRate: transactionData.exchangeRate || 4000,
      status: transactionData.status || 'pending',
      type: transactionData.type || 'recharge',
    });

    return await newTransaction.save();
  }

  async findByUser(
    userId: mongoose.Types.ObjectId,
  ): Promise<TransactionHistory[]> {
    return this.transactionHistoryModel
      .find({ userId })
      .sort({ createdAt: -1 })
      .exec();
  }

  async findById(
    transactionId: string,
    userId: mongoose.Types.ObjectId,
  ): Promise<TransactionHistory | null> {
    return this.transactionHistoryModel
      .findOne({ _id: transactionId, userId })
      .exec();
  }

  async updateStatus(
    transactionId: string,
    status: 'pending' | 'completed' | 'failed',
  ): Promise<TransactionHistory | null> {
    return this.transactionHistoryModel
      .findByIdAndUpdate(transactionId, { status }, { new: true })
      .exec();
  }

  async findByReference(reference: string): Promise<TransactionHistory | null> {
    return this.transactionHistoryModel.findOne({ reference }).exec();
  }

  async sumCompletedTransactionsByUser(
    userId: mongoose.Types.ObjectId,
  ): Promise<number> {
    const result = await this.transactionHistoryModel
      .aggregate([
        {
          $match: {
            userId: userId,
            status: 'completed',
          },
        },
        {
          $group: {
            _id: null,
            totalSum: { $sum: '$amountUSD' },
          },
        },
      ])
      .exec();

    return result.length > 0 ? result[0].totalSum : 0;
  }
}
