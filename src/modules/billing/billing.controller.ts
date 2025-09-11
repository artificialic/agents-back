import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { BillingService } from './billing.service';
import { AuthGuard } from '../auth/auth.guard';

@Controller('billing')
@UseGuards(AuthGuard)
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  /**
   * Obtiene la TRM del día actual o de una fecha específica
   */
  @Get('trm')
  async getTrmRate(@Query('date') date?: string) {
    return await this.billingService.getTrmRate(date);
  }
}
