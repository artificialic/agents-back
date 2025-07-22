import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

export interface Agent {
  id: string;
  name: string;
  description?: string;
  created_at: string;
  updated_at: string;
  voice_id?: string;
  llm_id?: string;
  general_prompt?: string;
  begin_message?: string;
  general_tools?: any[];
  webhook_url?: string;
  boosted_keywords?: string[];
  enable_backchannel?: boolean;
  ambient_sound?: string;
  language?: string;
  pronunciation_dictionary?: any[];
  opt_out_sensitive_data_storage?: boolean;
  knowledge_base_id?: string;
  inbound_dynamic_variables_webhook_url?: string;
  end_call_after_silence_ms?: number;
  max_call_duration_ms?: number;
  interruption_sensitivity?: number;
  llm_websocket_url?: string;
  responsiveness?: number;
  enable_voicemail_detection?: boolean;
  voicemail_message?: string;
  voicemail_detection_timeout_ms?: number;
  speed?: number;
  volume?: number;
  normalize_for_speech?: boolean;
  format_text?: boolean;
  filter_noise?: boolean;
  enable_transcription_formatting?: boolean;
  post_call_analysis_schema?: any;
  agent_id?: string;
}

export interface AgentsListResponse {
  data: Agent[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
  };
}

@Injectable()
export class AgentsService {
  private readonly baseUrl = 'https://api.retellai.com';

  constructor(private readonly httpService: HttpService) {}

  private getHeaders(apiKey: string) {
    return {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    };
  }

  async getAgents(apiKey: string): Promise<AgentsListResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.baseUrl}/list-agents`, {
          headers: this.getHeaders(apiKey),
        }),
      );

      return response.data as AgentsListResponse;
    } catch (error: any) {
      console.error('Error fetching agents:', error);
      throw new HttpException(
        'Error al obtener agentes de Retell AI',
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
