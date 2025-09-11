// @ts-nocheck
import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

export interface TrmResponse {
  valor: string;
  unidad: string;
  vigenciadesde: string;
  vigenciahasta: string;
}

export interface TrmApiResponse extends Array<TrmResponse> {}

@Injectable()
export class BillingService {
  private readonly logger = new Logger(BillingService.name);
  private readonly trmBaseUrl =
    'https://www.datos.gov.co/resource/32sa-8pi3.json';

  constructor(private readonly httpService: HttpService) {}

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
   * Gets the current date in YYYY-MM-DD format
   */
  private getCurrentDate(): string {
    return new Date().toISOString().split('T')[0];
  }
}
