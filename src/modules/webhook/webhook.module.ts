import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { WebhookController } from './webhook.controller';
import { WebhookService } from './webhook.service';
import { campaignCallSchema } from '../campaign-calls/campaign-call.model';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'CampaignCall', schema: campaignCallSchema },
    ]),
  ],
  controllers: [WebhookController],
  providers: [WebhookService],
  exports: [WebhookService],
})
export class WebhookModule {}
