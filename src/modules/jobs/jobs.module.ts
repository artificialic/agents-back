import { Module } from '@nestjs/common';
import { JobsService } from './jobs.service';
import { BillingModule } from '../billing/billing.module';
import { UsersModule } from '../users/users.module';
import { CampaignCallsModule } from '../campaign-calls/campaign-calls.module';
import { CampaignsModule } from '../campaigns/campaigns.module';
import { RetellModule } from '../retell/retell.module';

@Module({
  imports: [
    BillingModule,
    UsersModule,
    CampaignCallsModule,
    CampaignsModule,
    RetellModule,
  ],
  providers: [JobsService],
})
export class JobsModule {}
