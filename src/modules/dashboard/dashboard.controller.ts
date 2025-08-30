import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import * as mongoose from 'mongoose';
import { DashboardService } from './dashboard.service';
import { AuthGuard } from '../auth/auth.guard';

@Controller('dashboard')
@UseGuards(AuthGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  private getOwnerIdFromRequest(req: any): mongoose.Types.ObjectId {
    return new mongoose.Types.ObjectId(req.user.sub);
  }

  @Get('stats')
  async getDashboardStats(@Request() req: any) {
    const ownerId = this.getOwnerIdFromRequest(req);
    return await this.dashboardService.getDashboardStats(ownerId, req.apiKey);
  }
}
