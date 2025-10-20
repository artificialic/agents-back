import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  Res,
} from '@nestjs/common';
import { Response } from 'express';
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
  async getContactsByCampaign(
    @Param('campaignId') campaignId: string,
    @Query('callStatus') callStatus?: string,
  ) {
    const campaignObjectId = new mongoose.Types.ObjectId(campaignId);
    return await this.campaignCallsService.findByCampaign(
      campaignObjectId,
      callStatus,
    );
  }

  @Get(':campaignId/contacts/export')
  async exportContactsToCSV(
    @Param('campaignId') campaignId: string,
    @Res() res: Response,
  ) {
    const campaignObjectId = new mongoose.Types.ObjectId(campaignId);
    const csvContent =
      await this.campaignCallsService.exportContactsToCSV(campaignObjectId);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=campaign-${campaignId}-contacts.csv`,
    );
    res.send(csvContent);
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
