import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { HttpModule } from '@nestjs/axios';

import { CampaignCallsController } from './campaign-calls.controller';
import { CampaignCallsService } from './campaign-calls.service';
import { campaignCallSchema } from './campaign-call.model';
import { RetellService } from './retell.service';
import { CampaignsModule } from '../campaigns/campaigns.module';
import { RetellApiService } from '../retell/retell-api.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'CampaignCall', schema: campaignCallSchema },
    ]),
    HttpModule,
    CampaignsModule,
  ],
  controllers: [CampaignCallsController],
  providers: [CampaignCallsService, RetellService, RetellApiService],
  exports: [CampaignCallsService],
})
export class CampaignCallsModule {}
