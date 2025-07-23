export interface ListPhoneNumbersResponse {
  phone_numbers: any[];
}

export interface GetCallResponse {
  call: any;
}

import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class RetellApiService {
  private readonly baseUrl = 'https://api.retellai.com';

  constructor(private readonly httpService: HttpService) {}

  private getHeaders(token: string) {
    return {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
  }

  async listPhoneNumbers(token: string): Promise<ListPhoneNumbersResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.baseUrl}/list-phone-numbers`, {
          headers: this.getHeaders(token),
        }),
      );

      return response.data;
    } catch (error) {
      throw new HttpException(
        `Error al obtener números de teléfono: ${error.response?.data?.message || error.message}`,
        error.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async getCall(token: string, callId: string): Promise<GetCallResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.baseUrl}/v2/get-call/${callId}`, {
          headers: this.getHeaders(token),
        }),
      );

      return response.data;
    } catch (error) {
      throw new HttpException(
        `Error al obtener la llamada: ${error.response?.data?.message || error.message}`,
        error.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }
}
