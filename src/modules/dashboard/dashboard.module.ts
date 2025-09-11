import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { CampaignsModule } from '../campaigns/campaigns.module';
import { CampaignCallsModule } from '../campaign-calls/campaign-calls.module';
import { TransactionHistoryModule } from '../transaction-history/transaction-history.module';
import { RetellModule } from '../retell/retell.module';

@Module({
  imports: [
    CampaignsModule,
    CampaignCallsModule,
    TransactionHistoryModule,
    RetellModule,
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
