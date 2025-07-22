import {
  Controller,
  Post,
  Get,
  Body,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  Request,
} from '@nestjs/common';
import { BillingService, BillingItem } from './billing.service';
import { AuthGuard } from '../auth/auth.guard';
import { UsersService } from '../users/users.service';
import { FilterCriteria } from '../calls/retell.service';

@Controller('billing')
@UseGuards(AuthGuard)
export class BillingController {
  constructor(
    private readonly billingService: BillingService,
    private usersService: UsersService,
  ) {}

  /**
   * Calcula el billing total basado en llamadas reales
   */
  @Get('calls')
  @HttpCode(HttpStatus.OK)
  async getBillingFromCalls(@Request() req, @Query('date') date?: string) {
    const user = await this.usersService.findOneWithoutPassword(req.user.email);
    const billingConfig = user.billingConfig;

    return await this.billingService.getBillingsFromCalls(
      req.apiKey,
      billingConfig,
      date,
    );
  }

  /**
   * Calcula el billing total basado en llamadas reales con filtros personalizados
   */
  @Post('calls/calculate')
  @HttpCode(HttpStatus.OK)
  async calculateBillingFromCalls(
    @Request() req,
    @Body()
    body: {
      date?: string;
      filter_criteria?: FilterCriteria;
    },
  ) {
    const user = await this.usersService.findOneWithoutPassword(req.user.email);
    const billingConfig = user.billingConfig;

    return await this.billingService.getBillingsFromCalls(
      req.apiKey,
      billingConfig,
      body.date,
      body.filter_criteria,
    );
  }

  /**
   * Calcula el billing total convirtiendo items de USD a COP (LEGACY - usando datos hardcodeados)
   */
  @Get('')
  @HttpCode(HttpStatus.OK)
  async getBillingItems(@Request() req) {
    const user = await this.usersService.findOneWithoutPassword(req.user.email);
    const billingConfig = user.billingConfig;

    return await this.billingService.getBillings(billingConfig);
  }

  /**
   * Obtiene la TRM del día actual o de una fecha específica
   */
  @Get('trm')
  async getTrmRate(@Query('date') date?: string) {
    return await this.billingService.getTrmRate(date);
  }

  /**
   * Calcula el billing total convirtiendo items de USD a COP (LEGACY)
   */
  @Post('calculate')
  @HttpCode(HttpStatus.OK)
  async calculateBilling(
    @Body() body: { items: BillingItem[]; date?: string },
    @Request() req,
  ) {
    const user = await this.usersService.findOneWithoutPassword(req.user.email);
    const billingConfig = user.billingConfig;

    return await this.billingService.getBillings(billingConfig);
  }

  /**
   * Convierte un monto específico de USD a COP
   */
  @Post('convert')
  @HttpCode(HttpStatus.OK)
  async convertUsdToCop(@Body() body: { amount: number; date?: string }) {
    return await this.billingService.convertUsdToCop(body.amount, body.date);
  }

  /**
   * Endpoint de ejemplo con datos de muestra (LEGACY)
   */
  @Post('example')
  @HttpCode(HttpStatus.OK)
  async calculateExampleBilling(@Query('date') date?: string) {
    const sampleItems: BillingItem[] = [
      {
        status: 'draft',
        amount_due: 1053,
        created: 1748871492,
        hosted_invoice_url: null,
        invoice_pdf: null,
      },
      {
        status: 'paid',
        amount_due: 750,
        created: 1748871000,
        hosted_invoice_url: 'https://example.com/invoice1',
        invoice_pdf: 'https://example.com/invoice1.pdf',
      },
      {
        status: 'pending',
        amount_due: 425,
        created: 1748870500,
        hosted_invoice_url: null,
        invoice_pdf: null,
      },
    ];

    return await this.billingService.calculateBilling(sampleItems, date);
  }
}
