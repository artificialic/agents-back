import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import * as mongoose from 'mongoose';
import { CampaignsService, CreateCampaignRequest } from './campaigns.service';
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
    return await this.campaignsService.findByUser(ownerId);
  }
}
