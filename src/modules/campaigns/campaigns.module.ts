import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { CampaignsController } from './campaigns.controller';
import { CampaignsService } from './campaigns.service';
import { campaignSchema } from './campaign.model';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: 'Campaign', schema: campaignSchema }]),
  ],
  controllers: [CampaignsController],
  providers: [CampaignsService],
  exports: [CampaignsService],
})
export class CampaignsModule {}
