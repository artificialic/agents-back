// @ts-nocheck
import { Injectable } from '@nestjs/common';
import * as mongoose from 'mongoose';
import { CampaignsService } from '../campaigns/campaigns.service';
import { CampaignCallsService } from '../campaign-calls/campaign-calls.service';
import { TransactionHistoryService } from '../transaction-history/transaction-history.service';
import { RetellApiService } from '../retell/retell-api.service';

export interface DashboardStats {
  campaignsCount: number;
  callsCount: number;
  transactionsSum: number;
  retellCalls: number;
  totalCallDuration: string;
  userSentimentStats: { [key: string]: number };
  callDirectionStats: { [key: string]: number };
}

@Injectable()
export class DashboardService {
  constructor(
    private readonly campaignsService: CampaignsService,
    private readonly campaignCallsService: CampaignCallsService,
    private readonly transactionHistoryService: TransactionHistoryService,
    private readonly retellService: RetellApiService,
  ) {}

  async getDashboardStats(
    owner: mongoose.Types.ObjectId,
    apiKey: string,
  ): Promise<DashboardStats> {
    const campaignsCount = await this.campaignsService.countByUser(owner);
    const callsCount = await this.campaignCallsService.countByOwner(owner);
    const transactionsSum =
      await this.transactionHistoryService.sumCompletedTransactionsByUser(
        owner,
      );

    const retellCallsResponse = await this.retellService.listCalls(apiKey, {});
    const retellCalls = retellCallsResponse.length;
    const totalDurationMs = retellCallsResponse.reduce(
      (total, call) => total + (call.duration_ms || 0),
      0,
    );

    const totalMinutes = Math.floor(totalDurationMs / 1000 / 60);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    const totalCallDuration = `${hours}:${minutes.toString().padStart(2, '0')}`;

    const userSentimentStats = {};
    retellCallsResponse.forEach((call) => {
      const sentiment = call?.call_analysis?.user_sentiment || 'Unknown';
      userSentimentStats[sentiment] = (userSentimentStats[sentiment] || 0) + 1;
    });

    const callDirectionStats = {};
    retellCallsResponse.forEach((call) => {
      const direction = call?.direction || 'Unknown';
      callDirectionStats[direction] = (callDirectionStats[direction] || 0) + 1;
    });

    return {
      campaignsCount,
      callsCount,
      transactionsSum,
      retellCalls,
      totalCallDuration,
      userSentimentStats,
      callDirectionStats,
    };
  }
}
