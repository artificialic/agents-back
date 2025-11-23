export interface ListPhoneNumbersResponse {
  phone_numbers: any[];
}

export interface Voice {
  voice_id: string;
  voice_name: string;
  provider?: string;
  language?: string;
  gender?: string;
  accent?: string;
}

export interface ListVoicesResponse {
  voices: Voice[];
}

export interface KnowledgeBase {
  knowledge_base_id: string;
  knowledge_base_name: string;
  created_at?: string;
  updated_at?: string;
  description?: string;
}

export interface ListKnowledgeBasesResponse {
  knowledge_bases: KnowledgeBase[];
}

export interface KnowledgeBaseText {
  text: string;
  title: string;
}

export interface CreateKnowledgeBaseRequest {
  knowledge_base_name: string;
  knowledge_base_texts?: KnowledgeBaseText[];
  knowledge_base_urls?: string[];
  enable_auto_refresh?: boolean;
}

export interface CreateKnowledgeBaseResponse {
  knowledge_base_id: string;
  knowledge_base_name: string;
  status: 'in_progress' | 'complete' | 'error';
  knowledge_base_sources?: any[];
  enable_auto_refresh?: boolean;
  last_refreshed_timestamp?: number;
}

export interface ListRetellLlmsResponse {
  retell_llms: RetellLLM[];
}

export interface CreateAgentRequest {
  agent_name: string;
  voice_id: string;
  response_engine: {
    type: string;
    llm_id: string;
    version: number;
  };
}

export interface PhoneNumber {
  phone_number: string;
  inbound_agent_id?: string;
  outbound_agent_id?: string;
  nickname?: string;
  area_code?: number;
  last_modification_timestamp?: number;
}

export interface ImportPhoneNumberRequest {
  phone_number: string;
  termination_uri: string;
  sip_trunk_auth_username: string;
  sip_trunk_auth_password: string;
  inbound_agent_id?: string;
  outbound_agent_id?: string;
  inbound_agent_version?: number;
  outbound_agent_version?: number;
  nickname?: string;
  inbound_webhook_url?: string;
}

export interface SetupSmsWebhookRequest {
  sms_provider: string;
  phone_number: string;
  account_sid: string;
  auth_token: string;
}

export interface SetupSmsWebhookResponse {
  success: boolean;
  message?: string;
}

export interface SearchCommunityVoiceRequest {
  search_query: string;
}

export interface SearchCommunityVoiceResponse {
  voices: Voice[];
}

export interface AddCommunityVoiceRequest {
  provider_voice_id: string;
  public_user_id: string;
  voice_name: string;
}

export interface AddCommunityVoiceResponse {
  voice_id: string;
  voice_name: string;
  provider?: string;
}

export interface CreatePhoneCallRequest {
  from_number: string;
  to_number: string;
  retell_llm_dynamic_variables?: Record<string, any>;
  custom_sip_headers?: Record<string, any>;
  agent_id?: string;
  metadata?: Record<string, any>;
  drop_call_if_machine_detected?: boolean;
}

export interface CreatePhoneCallResponse {
  call_id: string;
  call_status: string;
  agent_id?: string;
  from_number?: string;
  to_number?: string;
}

export interface CreateWebCallRequest {
  agent_id: string;
  agent_version?: number;
  metadata?: Record<string, any>;
  retell_llm_dynamic_variables?: Record<string, any>;
}

export interface CreateWebCallResponse {
  call_id: string;
  access_token: string;
  sample_rate?: number;
  agent_id: string;
}

export interface GetCallResponse {
  call: any;
}

export interface Agent {
  id: string;
  agent_name: string;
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
  //
  version: number;
}

export interface RetellLLM {
  llm_id: string;
  begin_message?: string;
  general_prompt?: string;
  general_tools?: any[];
  states?: any[];
  starting_state?: string;
  created_at?: string;
  updated_at?: string;
}

export interface CreateRetellLLMRequest {
  begin_message?: string;
  general_prompt?: string;
  general_tools?: any[];
  model?: string;
  states?: any[];
  starting_state?: string;
}

export interface AgentsListResponse {
  data: Agent[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
  };
}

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
import * as FormData from 'form-data';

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

  async listVoices(token: string): Promise<ListVoicesResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.baseUrl}/list-voices`, {
          headers: this.getHeaders(token),
        }),
      );

      return response.data;
    } catch (error: any) {
      throw new HttpException(
        `Error al obtener voces: ${error.response?.data?.message || error.message}`,
        error.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async listKnowledgeBases(token: string): Promise<ListKnowledgeBasesResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.baseUrl}/list-knowledge-bases`, {
          headers: this.getHeaders(token),
        }),
      );

      return response.data;
    } catch (error: any) {
      throw new HttpException(
        `Error al obtener bases de conocimiento: ${error.response?.data?.message || error.message}`,
        error.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async createKnowledgeBase(
    token: string,
    formData: FormData,
  ): Promise<CreateKnowledgeBaseResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.baseUrl}/create-knowledge-base`,
          formData,
          {
            headers: {
              ...this.getHeaders(token),
              ...formData.getHeaders(),
            },
          },
        ),
      );

      return response.data as CreateKnowledgeBaseResponse;
    } catch (error: any) {
      throw new HttpException(
        `Error al crear base de conocimiento: ${error.response?.data?.message || error.message}`,
        error.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async deleteKnowledgeBase(
    token: string,
    knowledgeBaseId: string,
  ): Promise<void> {
    try {
      await firstValueFrom(
        this.httpService.delete(
          `${this.baseUrl}/delete-knowledge-base/${knowledgeBaseId}`,
          {
            headers: this.getHeaders(token),
          },
        ),
      );
    } catch (error: any) {
      throw new HttpException(
        `Error al eliminar la base de conocimiento: ${error.response?.data?.message || error.message}`,
        error.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async addKnowledgeBaseSources(
    token: string,
    knowledgeBaseId: string,
    formData: FormData,
  ): Promise<CreateKnowledgeBaseResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.baseUrl}/add-knowledge-base-sources/${knowledgeBaseId}`,
          formData,
          {
            headers: {
              ...this.getHeaders(token),
              ...formData.getHeaders(),
            },
          },
        ),
      );

      return response.data as CreateKnowledgeBaseResponse;
    } catch (error: any) {
      throw new HttpException(
        `Error al agregar fuentes a la base de conocimiento: ${error.response?.data?.message || error.message}`,
        error.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async deleteKnowledgeBaseSource(
    token: string,
    knowledgeBaseId: string,
    sourceId: string,
  ): Promise<CreateKnowledgeBaseResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.delete(
          `${this.baseUrl}/delete-knowledge-base-source/${knowledgeBaseId}/source/${sourceId}`,
          {
            headers: this.getHeaders(token),
          },
        ),
      );

      return response.data as CreateKnowledgeBaseResponse;
    } catch (error: any) {
      throw new HttpException(
        `Error al eliminar fuente de la base de conocimiento: ${error.response?.data?.message || error.message}`,
        error.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async listRetellLlms(token: string): Promise<ListRetellLlmsResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.baseUrl}/list-retell-llms`, {
          headers: this.getHeaders(token),
        }),
      );

      return response.data;
    } catch (error: any) {
      throw new HttpException(
        `Error al obtener LLMs: ${error.response?.data?.message || error.message}`,
        error.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async updatePhoneNumber(
    token: string,
    phoneNumber: string,
    updateData: Partial<PhoneNumber>,
  ): Promise<PhoneNumber> {
    try {
      const response = await firstValueFrom(
        this.httpService.patch(
          `${this.baseUrl}/update-phone-number/${phoneNumber}`,
          updateData,
          {
            headers: this.getHeaders(token),
          },
        ),
      );

      return response.data as PhoneNumber;
    } catch (error: any) {
      throw new HttpException(
        `Error al actualizar número de teléfono: ${error.response?.data?.message || error.message}`,
        error.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async deletePhoneNumber(
    token: string,
    phoneNumber: string,
  ): Promise<{ success: boolean; message?: string }> {
    try {
      const response = await firstValueFrom(
        this.httpService.delete(
          `${this.baseUrl}/delete-phone-number/${phoneNumber}`,
          {
            headers: this.getHeaders(token),
          },
        ),
      );

      return response.data;
    } catch (error: any) {
      throw new HttpException(
        `Error al eliminar número de teléfono: ${error.response?.data?.message || error.message}`,
        error.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async importPhoneNumber(
    token: string,
    importData: ImportPhoneNumberRequest,
  ): Promise<PhoneNumber> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.baseUrl}/import-phone-number`,
          importData,
          {
            headers: this.getHeaders(token),
          },
        ),
      );

      return response.data as PhoneNumber;
    } catch (error: any) {
      throw new HttpException(
        `Error al importar número de teléfono: ${error.response?.data?.message || error.message}`,
        error.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async setupSmsWebhook(
    token: string,
    setupData: SetupSmsWebhookRequest,
  ): Promise<SetupSmsWebhookResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(`${this.baseUrl}/setup-sms-webhook`, setupData, {
          headers: this.getHeaders(token),
        }),
      );

      return response.data as SetupSmsWebhookResponse;
    } catch (error: any) {
      throw new HttpException(
        `Error al configurar webhook SMS: ${error.response?.data?.message || error.message}`,
        error.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async searchCommunityVoice(
    token: string,
    searchData: SearchCommunityVoiceRequest,
  ): Promise<SearchCommunityVoiceResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.baseUrl}/search-community-voice`,
          searchData,
          {
            headers: this.getHeaders(token),
          },
        ),
      );

      return response.data as SearchCommunityVoiceResponse;
    } catch (error: any) {
      throw new HttpException(
        `Error al buscar voces de la comunidad: ${error.response?.data?.message || error.message}`,
        error.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async addCommunityVoice(
    token: string,
    voiceData: AddCommunityVoiceRequest,
  ): Promise<AddCommunityVoiceResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.baseUrl}/add-community-voice`,
          voiceData,
          {
            headers: this.getHeaders(token),
          },
        ),
      );

      return response.data as AddCommunityVoiceResponse;
    } catch (error: any) {
      throw new HttpException(
        `Error al agregar voz de la comunidad: ${error.response?.data?.message || error.message}`,
        error.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async createPhoneCall(
    token: string,
    callData: CreatePhoneCallRequest,
  ): Promise<CreatePhoneCallResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.baseUrl}/v2/create-phone-call`,
          callData,
          {
            headers: this.getHeaders(token),
          },
        ),
      );

      return response.data as CreatePhoneCallResponse;
    } catch (error: any) {
      throw new HttpException(
        `Error al crear llamada telefónica: ${error.response?.data?.message || error.message}`,
        error.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async createWebCall(
    token: string,
    callData: CreateWebCallRequest,
  ): Promise<CreateWebCallResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(`${this.baseUrl}/v2/create-web-call`, callData, {
          headers: this.getHeaders(token),
        }),
      );

      return response.data as CreateWebCallResponse;
    } catch (error: any) {
      throw new HttpException(
        `Error al crear llamada web: ${error.response?.data?.message || error.message}`,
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

  async getAgent(token: string, agentId: string): Promise<Agent> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.baseUrl}/get-agent/${agentId}`, {
          headers: this.getHeaders(token),
        }),
      );

      return response.data as Agent;
    } catch (error: any) {
      throw new HttpException(
        `Error al obtener el agente: ${error.response?.data?.message || error.message}`,
        error.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async getAgentVersions(token: string, agentId: string): Promise<Agent[]> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.baseUrl}/get-agent-versions/${agentId}`, {
          headers: this.getHeaders(token),
        }),
      );

      return response.data as Agent[];
    } catch (error: any) {
      throw new HttpException(
        `Error al obtener las versiones del agente: ${error.response?.data?.message || error.message}`,
        error.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async createAgent(
    token: string,
    agentData: CreateAgentRequest,
  ): Promise<Agent> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(`${this.baseUrl}/create-agent`, agentData, {
          headers: this.getHeaders(token),
        }),
      );

      return response.data as Agent;
    } catch (error: any) {
      throw new HttpException(
        `Error al crear el agente: ${error.response?.data?.message || error.message}`,
        error.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async updateAgent(
    token: string,
    agentId: string,
    updateData: Partial<Agent>,
  ): Promise<Agent> {
    try {
      const response = await firstValueFrom(
        this.httpService.patch(
          `${this.baseUrl}/update-agent/${agentId}`,
          updateData,
          {
            headers: this.getHeaders(token),
          },
        ),
      );

      return response.data as Agent;
    } catch (error: any) {
      throw new HttpException(
        `Error al actualizar el agente: ${error.response?.data?.message || error.message}`,
        error.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async deleteAgent(
    token: string,
    agentId: string,
  ): Promise<{ success: boolean; message?: string }> {
    try {
      const response = await firstValueFrom(
        this.httpService.delete(`${this.baseUrl}/delete-agent/${agentId}`, {
          headers: this.getHeaders(token),
        }),
      );

      return response.data;
    } catch (error: any) {
      throw new HttpException(
        `Error al eliminar el agente: ${error.response?.data?.message || error.message}`,
        error.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async publishAgent(
    token: string,
    agentId: string,
  ): Promise<{ success: boolean; message?: string }> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.baseUrl}/publish-agent/${agentId}`,
          {},
          {
            headers: this.getHeaders(token),
          },
        ),
      );

      return response.data;
    } catch (error: any) {
      throw new HttpException(
        `Error al publicar el agente: ${error.response?.data?.message || error.message}`,
        error.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async getRetellLLM(token: string, llmId: string): Promise<RetellLLM> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.baseUrl}/get-retell-llm/${llmId}`, {
          headers: this.getHeaders(token),
        }),
      );

      return response.data as RetellLLM;
    } catch (error: any) {
      throw new HttpException(
        `Error al obtener Retell LLM: ${error.response?.data?.message || error.message}`,
        error.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async createRetellLLM(
    token: string,
    llmData: CreateRetellLLMRequest,
  ): Promise<RetellLLM> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(`${this.baseUrl}/create-retell-llm`, llmData, {
          headers: this.getHeaders(token),
        }),
      );

      return response.data as RetellLLM;
    } catch (error: any) {
      throw new HttpException(
        `Error al crear Retell LLM: ${error.response?.data?.message || error.message}`,
        error.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async updateRetellLLM(
    token: string,
    llmId: string,
    updateData: Partial<RetellLLM>,
  ): Promise<RetellLLM> {
    try {
      const response = await firstValueFrom(
        this.httpService.patch(
          `${this.baseUrl}/update-retell-llm/${llmId}`,
          updateData,
          {
            headers: this.getHeaders(token),
          },
        ),
      );

      return response.data as RetellLLM;
    } catch (error: any) {
      throw new HttpException(
        `Error al actualizar Retell LLM: ${error.response?.data?.message || error.message}`,
        error.response?.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async listCalls(
    token: string,
    request: ListCallsRequest,
  ): Promise<ListCallsResponse> {
    try {
      const defaultFilters: ListCallsRequest = {
        sort_order: 'descending',
        ...request,
      };

      const response = await firstValueFrom(
        this.httpService.post(`${this.baseUrl}/v2/list-calls`, defaultFilters, {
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
        this.httpService.get(`${this.baseUrl}/get-concurrency`, {
          headers: this.getHeaders(token),
        }),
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
