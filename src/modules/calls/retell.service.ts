export interface TimestampFilter {
  upper_threshold?: number;
  lower_threshold?: number;
}

export interface FilterCriteria {
  agent_id?: string[];
  call_status?: string[];
  call_type?: string[];
  direction?: string[];
  user_sentiment?: string[];
  call_successful?: boolean[];
  start_timestamp?: TimestampFilter;
}

export interface ListCallsRequest {
  filter_criteria?: FilterCriteria;
  sort_order?: 'ascending' | 'descending';
  limit?: number;
}

export interface ListCallsResponse {
  calls: any[];
}

export interface ConcurrencyResponse {
  current_concurrency: number;
  concurrency_limit: number;
  base_concurrency: number;
  purchased_concurrency: number;
  concurrency_purchase_limit: number;
  remaining_purchase_limit: number;
}

import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class RetellService {
  private readonly baseUrl = 'https://api.retellai.com/v2';

  constructor(private readonly httpService: HttpService) {}

  private getHeaders(token: string) {
    return {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
  }

  async listCalls(
    token: string,
    request: ListCallsRequest,
  ): Promise<ListCallsResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(`${this.baseUrl}/list-calls`, request, {
          headers: this.getHeaders(token),
        }),
      );

      return response.data;
    } catch (error) {
      throw new HttpException(
        `Error listing calls: ${error.response?.data?.message || error.message}`,
        error.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async getConcurrency(token: string): Promise<ConcurrencyResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(
          `${this.baseUrl.replace('/v2', '')}/get-concurrency`,
          {
            headers: this.getHeaders(token),
          },
        ),
      );

      return response.data;
    } catch (error) {
      throw new HttpException(
        `Error getting concurrency: ${error.response?.data?.message || error.message}`,
        error.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }
}
