import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  UseGuards,
  Request,
  NotFoundException,
} from '@nestjs/common';
import * as mongoose from 'mongoose';
import {
  CampaignsService,
  CreateCampaignRequest,
  UpdateCampaignRequest,
} from './campaigns.service';
import { AuthGuard } from '../auth/auth.guard';

@Controller('campaigns')
@UseGuards(AuthGuard)
export class CampaignsController {
  constructor(private readonly campaignsService: CampaignsService) {}

  private getOwnerIdFromRequest(req: any): mongoose.Types.ObjectId {
    return new mongoose.Types.ObjectId(req.user.sub);
  }

  @Post()
  async create(@Request() req: any, @Body() body: CreateCampaignRequest) {
    const ownerId = this.getOwnerIdFromRequest(req);
    return await this.campaignsService.create(ownerId, body);
  }

  @Get('by-user')
  async findByUser(@Request() req: any) {
    const ownerId = this.getOwnerIdFromRequest(req);
    return await this.campaignsService.findByUser(ownerId, req.apiKey);
  }

  @Get('by-user/:id')
  async findByUserAndId(@Request() req: any, @Param('id') id: string) {
    const ownerId = this.getOwnerIdFromRequest(req);
    const campaignId = new mongoose.Types.ObjectId(id);
    const campaign = await this.campaignsService.findById(campaignId);

    if (!campaign || !campaign.owner.equals(ownerId)) {
      throw new NotFoundException(
        'Campaign not found or you do not have permission to view it',
      );
    }

    return campaign;
  }

  @Put(':id')
  async update(
    @Request() req: any,
    @Param('id') id: string,
    @Body() body: UpdateCampaignRequest,
  ) {
    const ownerId = this.getOwnerIdFromRequest(req);
    const campaignId = new mongoose.Types.ObjectId(id);

    const updatedCampaign = await this.campaignsService.update(
      campaignId,
      ownerId,
      body,
    );

    if (!updatedCampaign) {
      throw new NotFoundException(
        'Campaign not found or you do not have permission to edit it',
      );
    }

    return updatedCampaign;
  }
}
