import { Module } from '@nestjs/common';
import { JobsService } from './jobs.service';
import { BillingModule } from '../billing/billing.module';
import { UsersModule } from '../users/users.module';
import { CampaignCallsModule } from '../campaign-calls/campaign-calls.module';
import { CampaignsModule } from '../campaigns/campaigns.module';

@Module({
  imports: [BillingModule, UsersModule, CampaignCallsModule, CampaignsModule],
  providers: [JobsService],
})
export class JobsModule {}
