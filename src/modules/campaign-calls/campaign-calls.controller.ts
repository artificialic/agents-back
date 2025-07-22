import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import * as mongoose from 'mongoose';
import {
  CampaignCallsService,
  AddContactsRequest,
} from './campaign-calls.service';
import { AuthGuard } from '../auth/auth.guard';

@Controller('campaigns')
@UseGuards(AuthGuard)
export class CampaignCallsController {
  constructor(private readonly campaignCallsService: CampaignCallsService) {}

  @Post(':campaignId/contacts')
  async addContacts(
    @Param('campaignId') campaignId: string,
    @Body() body: AddContactsRequest,
  ) {
    const campaignObjectId = new mongoose.Types.ObjectId(campaignId);
    return await this.campaignCallsService.addContactsToCampaign(
      campaignObjectId,
      body.contacts,
    );
  }

  @Get(':campaignId/contacts')
  async getContactsByCampaign(@Param('campaignId') campaignId: string) {
    const campaignObjectId = new mongoose.Types.ObjectId(campaignId);
    return await this.campaignCallsService.findByCampaign(campaignObjectId);
  }

  @Post(':campaignId/process-calls')
  async processCallsForCampaign(
    @Param('campaignId') campaignId: string,
    @Request() req: any,
  ) {
    const campaignObjectId = new mongoose.Types.ObjectId(campaignId);
    return await this.campaignCallsService.processCallsForCampaign(
      campaignObjectId,
      req.apiKey,
    );
  }
}
