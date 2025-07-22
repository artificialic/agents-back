// @ts-nocheck
import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { RetellService } from '../calls/retell.service';
import { retellSampleData } from './retell-data';

export interface TrmResponse {
  valor: string;
  unidad: string;
  vigenciadesde: string;
  vigenciahasta: string;
}

export interface TrmApiResponse extends Array<TrmResponse> {}

export interface RetellBillingItem {
  product_name: string;
  description: string;
  price: number;
  quantity: number;
  amount: number;
}

export interface RetellInvoice {
  status: string;
  hosted_invoice_url?: string;
  invoice_pdf?: string;
  amount_due: number;
  amount_paid: number;
  amount_remaining: number;
  billing_reason: string;
  created: number;
  ending_balance: number;
  paid: boolean;
  charge?: string;
  collection_method: string;
  items: RetellBillingItem[];
}

export interface BillingItem {
  status: string;
  amount_due: number;
  created: number;
  hosted_invoice_url?: string;
  invoice_pdf?: string;
}

export interface CallBillingCalculation {
  callId: string;
  duration: number;
  cost: number;
  status: string;
  created: number;
  agent_id?: string;
  call_type?: string;
}

export interface DetailedBillingCalculation {
  trmRate: number;
  trmDate: string;
  calls?: CallBillingCalculation[];
  invoices: Array<{
    originalInvoice: RetellInvoice;
    adjustedAmountUSD: number;
    amountCOP: number;
    items: Array<{
      product_name: string;
      description: string;
      originalAmountUSD: number;
      adjustedAmountUSD: number;
      amountCOP: number;
      quantity: number;
      unitPrice: number;
    }>;
  }>;
  summary: {
    totalOriginalUSD: number;
    totalAdjustedUSD: number;
    totalCOP: number;
    totalItems: number;
    appliedRate: {
      multiplier: number;
    };
  };
}

export interface UserBillingConfig {
  multiplier?: number;
}

export interface BillingCalculation {
  trmRate: number;
  trmDate: string;
  items: Array<{
    originalAmountUSD: number;
    amountCOP: number;
    status: string;
    created: number;
  }>;
  totalUSD: number;
  totalCOP: number;
}

export interface PricingConfig {
  elevenlabs_tts: number;
  gpt_4o_mini: number;
  gpt_4o: number;
  gpt_4o_realtime: number;
  background_voice_cancellation: number;
  knowledge_base_usage: number;
  batch_call: number;
  base_call_cost: number;
}

@Injectable()
export class BillingService {
  private readonly logger = new Logger(BillingService.name);
  private readonly trmBaseUrl =
    'https://www.datos.gov.co/resource/32sa-8pi3.json';

  private readonly defaultPricing: PricingConfig = {
    elevenlabs_tts: 0.07,
    gpt_4o_mini: 0.006,
    gpt_4o: 0.05,
    gpt_4o_realtime: 0.5,
    background_voice_cancellation: 0.005,
    knowledge_base_usage: 0.005,
    batch_call: 0.005,
    base_call_cost: 0.01,
  };

  constructor(
    private readonly httpService: HttpService,
    private readonly retellService: RetellService,
  ) {}

  /**
   * Gets the TRM (Representative Market Rate) for a specific date
   */
  async getTrmRate(date?: string): Promise<TrmResponse> {
    try {
      const targetDate = date || this.getCurrentDate();
      const url = date
        ? `${this.trmBaseUrl}?vigenciadesde=${targetDate}`
        : `${this.trmBaseUrl}?$order=vigenciadesde DESC&$limit=1`;
      console.log('Fetching TRM URL:', url);

      this.logger.log(`Fetching TRM rate for date: ${targetDate}`);

      const response = await firstValueFrom(
        this.httpService.get<TrmApiResponse>(url),
      );

      if (!response.data || response.data.length === 0) {
        throw new HttpException(
          'No TRM data found for the specified date',
          HttpStatus.NOT_FOUND,
        );
      }

      const trmData = response.data[0];

      if (!trmData.valor || !trmData.unidad) {
        throw new HttpException(
          'Invalid TRM data structure',
          HttpStatus.BAD_REQUEST,
        );
      }

      this.logger.log(
        `TRM rate obtained: ${trmData.valor} ${trmData.unidad}/USD`,
      );
      return trmData;
    } catch (error) {
      this.logger.error(`Error fetching TRM rate: ${error.message}`);
      throw new HttpException(
        `Error obtaining TRM rate: ${error.response?.data?.message || error.message}`,
        error.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  /**
   * Calculates cost for a single call based on duration and services used
   */
  private calculateCallCost(
    call: any,
    pricing: PricingConfig = this.defaultPricing,
  ): number {
    let totalCost = pricing.base_call_cost;

    const durationMinutes = (call.call_duration_ms || 0) / 1000 / 60;

    totalCost += durationMinutes * pricing.elevenlabs_tts;
    totalCost += durationMinutes * pricing.gpt_4o_mini;

    if (call.metadata?.background_noise_cancellation) {
      totalCost += durationMinutes * pricing.background_voice_cancellation;
    }

    if (call.metadata?.knowledge_base_queries) {
      totalCost +=
        call.metadata.knowledge_base_queries * pricing.knowledge_base_usage;
    }

    if (call.call_type === 'batch') {
      totalCost += pricing.batch_call;
    }

    return Math.round(totalCost * 100) / 100; // Redondear a 2 decimales
  }

  /**
   * Gets billing calculations using real call data
   */
  async getBillingsFromCalls(
    token: string,
    billingConfig?: UserBillingConfig,
    date?: string,
    filterCriteria?: any,
  ): Promise<DetailedBillingCalculation> {
    try {
      const safeConfig: UserBillingConfig = {
        multiplier: billingConfig?.multiplier || 1,
      };

      const callsResponse = await this.retellService.listCalls(token, {
        filter_criteria: filterCriteria,
        sort_order: 'descending',
        limit: 1000,
      });

      const trmResponse = await this.getTrmRate(date);
      const trmRate = parseFloat(trmResponse.valor);

      let totalOriginalUSD = 0;
      let totalAdjustedUSD = 0;

      const callCalculations: CallBillingCalculation[] = callsResponse.map(
        (call) => {
          const cost = this.calculateCallCost(call);
          const adjustedCost = this.applyUserRate(cost, safeConfig);

          totalOriginalUSD += cost;
          totalAdjustedUSD += adjustedCost;

          return {
            callId: call.call_id,
            duration: call.call_duration_ms || 0,
            cost: adjustedCost,
            status: call.call_status,
            created: call.start_timestamp,
            agent_id: call.agent_id,
            call_type: call.call_type,
          };
        },
      );

      const totalCOP = Math.round(totalAdjustedUSD * trmRate * 100) / 100;

      const artificialInvoice: RetellInvoice = {
        status: 'calculated',
        amount_due: totalAdjustedUSD,
        amount_paid: 0,
        amount_remaining: totalAdjustedUSD,
        billing_reason: 'call_usage',
        created: Math.floor(Date.now() / 1000),
        ending_balance: 0,
        paid: false,
        collection_method: 'charge_automatically',
        items: [
          {
            product_name: 'call_usage',
            description: `${callCalculations.length} calls processed`,
            price: totalAdjustedUSD / callCalculations.length || 0,
            quantity: callCalculations.length,
            amount: totalAdjustedUSD,
          },
        ],
      };

      const calculation: DetailedBillingCalculation = {
        trmRate,
        trmDate: trmResponse.vigenciadesde,
        calls: callCalculations,
        invoices: [
          {
            originalInvoice: artificialInvoice,
            adjustedAmountUSD: totalAdjustedUSD,
            amountCOP: totalCOP,
            items: [
              {
                product_name: 'call_usage',
                description: `${callCalculations.length} calls processed`,
                originalAmountUSD: totalOriginalUSD,
                adjustedAmountUSD: totalAdjustedUSD,
                amountCOP: totalCOP,
                quantity: callCalculations.length,
                unitPrice: totalAdjustedUSD / callCalculations.length || 0,
              },
            ],
          },
        ],
        summary: {
          totalOriginalUSD,
          totalAdjustedUSD,
          totalCOP,
          totalItems: callCalculations.length,
          appliedRate: {
            multiplier: safeConfig.multiplier,
          },
        },
      };

      this.logger.log(
        `Call billing calculation completed: ${callCalculations.length} calls, ${totalOriginalUSD} USD → ${totalAdjustedUSD} USD = ${totalCOP} COP (Rate: ${trmRate}, Multiplier: ${safeConfig.multiplier}x)`,
      );

      return calculation;
    } catch (error) {
      this.logger.error(`Error calculating call billing: ${error.message}`);
      throw error;
    }
  }

  /**
   * Calculates billing by converting amounts from USD to COP using the daily TRM rate
   */
  async calculateBilling(
    items: BillingItem[],
    date?: string,
  ): Promise<BillingCalculation> {
    try {
      const trmResponse = await this.getTrmRate(date);
      const trmRate = parseFloat(trmResponse.valor);

      let totalUSD = 0;
      const convertedItems = items.map((item) => {
        const amountCOP = item.amount_due * trmRate;
        totalUSD += item.amount_due;

        return {
          originalAmountUSD: item.amount_due,
          amountCOP: Math.round(amountCOP * 100) / 100,
          status: item.status,
          created: item.created,
        };
      });

      const totalCOP = Math.round(totalUSD * trmRate * 100) / 100;

      const calculation: BillingCalculation = {
        trmRate,
        trmDate: trmResponse.vigenciadesde,
        items: convertedItems,
        totalUSD,
        totalCOP,
      };

      this.logger.log(
        `Billing calculation completed: ${totalUSD} USD = ${totalCOP} COP (Rate: ${trmRate})`,
      );

      return calculation;
    } catch (error) {
      this.logger.error(`Error calculating billing: ${error.message}`);
      throw error;
    }
  }

  /**
   * Converts a specific amount from USD to COP using the daily TRM rate
   */
  async convertUsdToCop(
    amountUSD: number,
    date?: string,
  ): Promise<{
    amountUSD: number;
    amountCOP: number;
    trmRate: number;
    date: string;
  }> {
    try {
      const trmResponse = await this.getTrmRate(date);
      const trmRate = parseFloat(trmResponse.valor);
      const amountCOP = Math.round(amountUSD * trmRate * 100) / 100;

      return {
        amountUSD,
        amountCOP,
        trmRate,
        date: trmResponse.vigenciadesde,
      };
    } catch (error) {
      this.logger.error(`Error converting USD to COP: ${error.message}`);
      throw error;
    }
  }

  /**
   * Gets billing calculations using retell sample data and user billing config (LEGACY)
   */
  async getBillings(
    billingConfig?: UserBillingConfig,
    date?: string,
  ): Promise<DetailedBillingCalculation> {
    try {
      const safeConfig: UserBillingConfig = {
        multiplier: billingConfig?.multiplier || 1,
      };

      const trmResponse = await this.getTrmRate(date);
      const trmRate = parseFloat(trmResponse.valor);

      let totalOriginalUSD = 0;
      let totalAdjustedUSD = 0;
      let totalItems = 0;

      const processedInvoices = retellSampleData.map((invoice) => {
        const adjustedAmount = this.applyUserRate(
          invoice.amount_due,
          safeConfig,
        );
        const amountCOP = Math.round(adjustedAmount * trmRate * 100) / 100;

        totalOriginalUSD += invoice.amount_due;
        totalAdjustedUSD += adjustedAmount;
        totalItems += invoice.items.length;

        const processedItems = invoice.items.map((item) => {
          const adjustedItemAmount = this.applyUserRate(
            item.amount,
            safeConfig,
          );
          const itemAmountCOP =
            Math.round(adjustedItemAmount * trmRate * 100) / 100;

          return {
            product_name: item.product_name,
            description: item.description,
            originalAmountUSD: item.amount,
            adjustedAmountUSD: adjustedItemAmount,
            amountCOP: itemAmountCOP,
            quantity: item.quantity,
            unitPrice: item.price,
          };
        });

        return {
          originalInvoice: invoice,
          adjustedAmountUSD: adjustedAmount,
          amountCOP,
          items: processedItems,
        };
      });

      const totalCOP = Math.round(totalAdjustedUSD * trmRate * 100) / 100;

      const calculation: DetailedBillingCalculation = {
        trmRate,
        trmDate: trmResponse.vigenciadesde,
        invoices: processedInvoices,
        summary: {
          totalOriginalUSD,
          totalAdjustedUSD,
          totalCOP,
          totalItems,
          appliedRate: {
            multiplier: safeConfig.multiplier,
          },
        },
      };

      this.logger.log(
        `Billing calculation completed: ${totalOriginalUSD} USD → ${totalAdjustedUSD} USD = ${totalCOP} COP (Rate: ${trmRate}, Multiplier: ${safeConfig.multiplier}x)`,
      );

      return calculation;
    } catch (error) {
      this.logger.error(`Error calculating billing: ${error.message}`);
      throw error;
    }
  }

  /**
   * Applies user billing configuration to an amount
   */
  private applyUserRate(
    originalAmount: number,
    userConfig: UserBillingConfig,
  ): number {
    const multiplier = userConfig?.multiplier || 1;
    return originalAmount * multiplier;
  }

  /**
   * Converts Retell invoices to simple billing items for backward compatibility
   */
  convertRetellInvoicesToBillingItems(
    invoices: RetellInvoice[] = retellSampleData,
  ): BillingItem[] {
    return invoices.map((invoice) => ({
      status: invoice.status,
      amount_due: invoice.amount_due,
      created: invoice.created,
      hosted_invoice_url: invoice.hosted_invoice_url,
      invoice_pdf: invoice.invoice_pdf,
    }));
  }

  /**
   * Gets the current date in YYYY-MM-DD format
   */
  private getCurrentDate(): string {
    return new Date().toISOString().split('T')[0];
  }

  /**
   * Formats a specific date for the TRM API
   */
  formatDateForTrm(date: Date): string {
    return date.toISOString().split('T')[0];
  }
}
