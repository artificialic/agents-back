import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { CampaignsModule } from '../campaigns/campaigns.module';
import { CampaignCallsModule } from '../campaign-calls/campaign-calls.module';
import { TransactionHistoryModule } from '../transaction-history/transaction-history.module';
import { CallsModule } from '../calls/calls.module';

@Module({
  imports: [
    CampaignsModule,
    CampaignCallsModule,
    TransactionHistoryModule,
    CallsModule,
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
