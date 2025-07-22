import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

export interface BatchCallTask {
  to_number: string;
  [key: string]: any;
}

export interface CreateBatchCallRequest {
  batch_call_name: string;
  from_number: string;
  schedule_type: 'now' | 'scheduled';
  trigger_timestamp?: number;
  tasks?: BatchCallTask[];
}

export interface BatchCallData {
  name: string;
  from_number: string;
  trigger_timestamp: number;
  tasks: BatchCallTask[];
}

export interface BatchCall {
  id: string;
  name: string;
  from_number: string;
  status: string;
  created_at: string;
  trigger_timestamp: number;
  tasks: BatchCallTask[];
}

export interface BatchCallListResponse {
  data: BatchCall[];
  total: number;
}

export interface BatchCallCreateResponse {
  id: string;
  name: string;
  from_number: string;
  status: string;
  created_at: string;
  trigger_timestamp: number;
}

@Injectable()
export class BatchCallsService {
  private readonly baseUrl = 'https://api.retellai.com';

  constructor(private readonly httpService: HttpService) {}

  private getHeaders(apiKey: string) {
    return {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    };
  }

  async getBatchCalls(apiKey: string): Promise<BatchCallListResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.baseUrl}/list-batch-call`, {
          headers: this.getHeaders(apiKey),
        }),
      );

      return response.data as BatchCallListResponse;
    } catch (error: any) {
      console.error('Error fetching batch calls:', error);
      throw new HttpException(
        'Error al obtener batch calls de Retell AI',
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async createBatchCall(
    apiKey: string,
    requestData: CreateBatchCallRequest,
  ): Promise<BatchCallCreateResponse> {
    try {
      const batchCallData: BatchCallData = {
        name: requestData.batch_call_name,
        from_number: requestData.from_number,
        trigger_timestamp:
          requestData.schedule_type === 'now'
            ? Date.now()
            : requestData.trigger_timestamp || Date.now(),
        tasks: requestData.tasks || [],
      };

      const response = await firstValueFrom(
        this.httpService.post(
          `${this.baseUrl}/create-batch-call`,
          batchCallData,
          {
            headers: this.getHeaders(apiKey),
          },
        ),
      );

      return response.data as BatchCallCreateResponse;
    } catch (error: any) {
      console.error('Error creating batch call:', error);
      throw new HttpException(
        'Error al crear batch call en Retell AI',
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
