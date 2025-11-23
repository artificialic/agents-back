import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { HttpModule } from '@nestjs/axios';

import { WebhookController } from './webhook.controller';
import { WebhookService } from './webhook.service';
import { campaignCallSchema } from '../campaign-calls/campaign-call.model';
import { UsersModule } from '../users/users.module';
import { PaymentsModule } from '../payments/payments.module';
import { CampaignCallsModule } from '../campaign-calls/campaign-calls.module';
import { CampaignsModule } from '../campaigns/campaigns.module';
import { ConfigModule } from '../config/config.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'CampaignCall', schema: campaignCallSchema },
    ]),
    HttpModule,
    UsersModule,
    PaymentsModule,
    CampaignCallsModule,
    CampaignsModule,
    ConfigModule,
  ],
  controllers: [WebhookController],
  providers: [WebhookService],
  exports: [WebhookService],
})
export class WebhookModule {}
