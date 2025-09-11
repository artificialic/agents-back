import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { WebhookController } from './webhook.controller';
import { WebhookService } from './webhook.service';
import { campaignCallSchema } from '../campaign-calls/campaign-call.model';
import { UsersModule } from '../users/users.module';
import { PaymentsModule } from '../payments/payments.module';
import { CampaignCallsModule } from '../campaign-calls/campaign-calls.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'CampaignCall', schema: campaignCallSchema },
    ]),
    UsersModule,
    PaymentsModule,
    CampaignCallsModule,
  ],
  controllers: [WebhookController],
  providers: [WebhookService],
  exports: [WebhookService],
})
export class WebhookModule {}
