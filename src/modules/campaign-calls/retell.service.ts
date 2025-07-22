import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

export interface CreatePhoneCallRequest {
  from_number: string;
  to_number: string;
  override_agent_id: string;
  override_agent_version?: number;
  metadata?: object;
  retell_llm_dynamic_variables?: object;
  custom_sip_headers?: object;
}

export interface CreatePhoneCallResponse {
  call_id: string;
  call_status: string;
  [key: string]: any;
}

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

  async createPhoneCall(
    token: string,
    callData: CreatePhoneCallRequest,
  ): Promise<CreatePhoneCallResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(`${this.baseUrl}/create-phone-call`, callData, {
          headers: this.getHeaders(token),
        }),
      );

      return response.data;
    } catch (error: any) {
      throw new HttpException(
        `Error creating phone call: ${error.response?.data?.message || error.message}`,
        error.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }
}
