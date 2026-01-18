import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  UseGuards,
  Request,
  HttpStatus,
  HttpCode,
  Param,
  UseInterceptors,
  UploadedFiles,
} from '@nestjs/common';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import * as FormData from 'form-data';
import {
  RetellApiService,
  ListCallsRequest,
  Agent,
  RetellLLM,
  PhoneNumber,
  ImportPhoneNumberRequest,
  SetupSmsWebhookRequest,
  CreatePhoneCallRequest,
  CreateWebCallRequest,
  CreateAgentRequest,
  SearchCommunityVoiceRequest,
  AddCommunityVoiceRequest,
  CreateKnowledgeBaseRequest,
  CreateRetellLLMRequest,
} from './retell-api.service';
import { AuthGuard } from '../auth/auth.guard';
import { ConfigService } from '../config/config.service';
import { Request as ExpressRequest } from 'express';
import * as mongoose from 'mongoose';

interface RequestWithApiKey extends ExpressRequest {
  apiKey?: string;
  user?: {
    sub: string;
    email: string;
    apiKey?: string;
  };
}

@Controller('retell')
@UseGuards(AuthGuard)
export class RetellController {
  constructor(
    private readonly retellApiService: RetellApiService,
    private readonly configService: ConfigService,
  ) {}

  @Get('phone-numbers')
  @HttpCode(HttpStatus.OK)
  async getPhoneNumbers(@Request() req: any) {
    return await this.retellApiService.listPhoneNumbers(req?.apiKey);
  }

  @Get('voices')
  @HttpCode(HttpStatus.OK)
  async getVoices(@Request() req: RequestWithApiKey) {
    return await this.retellApiService.listVoices(req.apiKey);
  }

  @Get('knowledge-bases')
  @HttpCode(HttpStatus.OK)
  async getKnowledgeBases(@Request() req: RequestWithApiKey) {
    return await this.retellApiService.listKnowledgeBases(req.apiKey);
  }

  @Post('knowledge-bases')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(AnyFilesInterceptor())
  async createKnowledgeBase(
    @Request() req: RequestWithApiKey,
    @Body() body: any,
    @UploadedFiles() files: Array<Express.Multer.File>,
  ) {
    const formData = new FormData();

    formData.append('knowledge_base_name', body.knowledge_base_name);

    if (files && files.length > 0) {
      files.forEach((file) => {
        formData.append('knowledge_base_files', file.buffer, file.originalname);
      });
    }

    formData.append('knowledge_base_urls', body.knowledge_base_urls || '[]');
    formData.append('knowledge_base_texts', body.knowledge_base_texts || '[]');
    formData.append('enable_auto_refresh', body.enable_auto_refresh || 'false');
    formData.append('auto_crawling_paths', body.auto_crawling_paths || '[]');

    return await this.retellApiService.createKnowledgeBase(
      req.apiKey,
      formData,
    );
  }

  @Delete('knowledge-bases/:knowledgeBaseId')
  @HttpCode(HttpStatus.OK)
  async deleteKnowledgeBase(
    @Request() req: RequestWithApiKey,
    @Param('knowledgeBaseId') knowledgeBaseId: string,
  ) {
    return await this.retellApiService.deleteKnowledgeBase(
      req.apiKey,
      knowledgeBaseId,
    );
  }

  @Post('knowledge-bases/:knowledgeBaseId/sources')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(AnyFilesInterceptor())
  async addKnowledgeBaseSources(
    @Request() req: RequestWithApiKey,
    @Param('knowledgeBaseId') knowledgeBaseId: string,
    @Body() body: any,
    @UploadedFiles() files: Array<Express.Multer.File>,
  ) {
    const formData = new FormData();

    if (files && files.length > 0) {
      files.forEach((file) => {
        formData.append('knowledge_base_files', file.buffer, file.originalname);
      });
    }

    formData.append('knowledge_base_urls', body.knowledge_base_urls || '[]');
    formData.append('knowledge_base_texts', body.knowledge_base_texts || '[]');

    return await this.retellApiService.addKnowledgeBaseSources(
      req.apiKey,
      knowledgeBaseId,
      formData,
    );
  }

  @Delete('knowledge-bases/:knowledgeBaseId/sources/:sourceId')
  @HttpCode(HttpStatus.OK)
  async deleteKnowledgeBaseSource(
    @Request() req: RequestWithApiKey,
    @Param('knowledgeBaseId') knowledgeBaseId: string,
    @Param('sourceId') sourceId: string,
  ) {
    return await this.retellApiService.deleteKnowledgeBaseSource(
      req.apiKey,
      knowledgeBaseId,
      sourceId,
    );
  }

  @Get('llms')
  @HttpCode(HttpStatus.OK)
  async getRetellLlms(@Request() req: RequestWithApiKey) {
    return await this.retellApiService.listRetellLlms(req.apiKey);
  }

  @Patch('phone-numbers/:phoneNumber')
  @HttpCode(HttpStatus.OK)
  async updatePhoneNumber(
    @Request() req: RequestWithApiKey,
    @Param('phoneNumber') phoneNumber: string,
    @Body() updateData: Partial<PhoneNumber>,
  ) {
    return await this.retellApiService.updatePhoneNumber(
      req.apiKey,
      phoneNumber,
      updateData,
    );
  }

  @Delete('phone-numbers/:phoneNumber')
  @HttpCode(HttpStatus.OK)
  async deletePhoneNumber(
    @Request() req: RequestWithApiKey,
    @Param('phoneNumber') phoneNumber: string,
  ) {
    return await this.retellApiService.deletePhoneNumber(
      req.apiKey,
      phoneNumber,
    );
  }

  @Post('phone-numbers/import')
  @HttpCode(HttpStatus.CREATED)
  async importPhoneNumber(
    @Request() req: RequestWithApiKey,
    @Body() importData: ImportPhoneNumberRequest,
  ) {
    return await this.retellApiService.importPhoneNumber(
      req.apiKey,
      importData,
    );
  }

  @Post('sms-webhook/setup')
  @HttpCode(HttpStatus.OK)
  async setupSmsWebhook(
    @Request() req: RequestWithApiKey,
    @Body() setupData: SetupSmsWebhookRequest,
  ) {
    return await this.retellApiService.setupSmsWebhook(req.apiKey, setupData);
  }

  @Post('search-community-voice')
  @HttpCode(HttpStatus.OK)
  async searchCommunityVoice(
    @Request() req: RequestWithApiKey,
    @Body() searchData: SearchCommunityVoiceRequest,
  ) {
    return await this.retellApiService.searchCommunityVoice(
      req.apiKey,
      searchData,
    );
  }

  @Post('add-community-voice')
  @HttpCode(HttpStatus.CREATED)
  async addCommunityVoice(
    @Request() req: RequestWithApiKey,
    @Body() voiceData: AddCommunityVoiceRequest,
  ) {
    return await this.retellApiService.addCommunityVoice(req.apiKey, voiceData);
  }

  @Get('call/:callId')
  @HttpCode(HttpStatus.OK)
  async getCall(@Request() req: any, @Param('callId') callId: string) {
    return await this.retellApiService.getCall(req?.apiKey, callId);
  }

  @Get('agents')
  async getAgents(@Request() req: RequestWithApiKey) {
    return await this.retellApiService.getAgents(req.apiKey);
  }

  @Get('agents/:agentId')
  @HttpCode(HttpStatus.OK)
  async getAgent(
    @Request() req: RequestWithApiKey,
    @Param('agentId') agentId: string,
  ) {
    return await this.retellApiService.getAgent(req.apiKey, agentId);
  }

  @Get('agents/:agentId/versions')
  @HttpCode(HttpStatus.OK)
  async getAgentVersions(
    @Request() req: RequestWithApiKey,
    @Param('agentId') agentId: string,
  ) {
    return await this.retellApiService.getAgentVersions(req.apiKey, agentId);
  }

  @Post('agents')
  @HttpCode(HttpStatus.CREATED)
  async createAgent(
    @Request() req: RequestWithApiKey,
    @Body() agentData: CreateAgentRequest,
  ) {
    return await this.retellApiService.createAgent(req.apiKey, agentData);
  }

  @Patch('agents/:agentId')
  @HttpCode(HttpStatus.OK)
  async updateAgent(
    @Request() req: RequestWithApiKey,
    @Param('agentId') agentId: string,
    @Body() updateData: Partial<Agent>,
  ) {
    return await this.retellApiService.updateAgent(
      req.apiKey,
      agentId,
      updateData,
    );
  }

  @Delete('agents/:agentId')
  @HttpCode(HttpStatus.OK)
  async deleteAgent(
    @Request() req: RequestWithApiKey,
    @Param('agentId') agentId: string,
  ) {
    return await this.retellApiService.deleteAgent(req.apiKey, agentId);
  }

  @Post('agents/:agentId/publish')
  @HttpCode(HttpStatus.OK)
  async publishAgent(
    @Request() req: RequestWithApiKey,
    @Param('agentId') agentId: string,
  ) {
    return await this.retellApiService.publishAgent(req.apiKey, agentId);
  }

  @Get('llm/:llmId')
  @HttpCode(HttpStatus.OK)
  async getRetellLLM(
    @Request() req: RequestWithApiKey,
    @Param('llmId') llmId: string,
  ) {
    return await this.retellApiService.getRetellLLM(req.apiKey, llmId);
  }

  @Post('llm')
  @HttpCode(HttpStatus.CREATED)
  async createRetellLLM(
    @Request() req: RequestWithApiKey,
    @Body() llmData: CreateRetellLLMRequest,
  ) {
    return await this.retellApiService.createRetellLLM(req.apiKey, llmData);
  }

  @Patch('llm/:llmId')
  @HttpCode(HttpStatus.OK)
  async updateRetellLLM(
    @Request() req: RequestWithApiKey,
    @Param('llmId') llmId: string,
    @Body() updateData: Partial<RetellLLM>,
  ) {
    return await this.retellApiService.updateRetellLLM(
      req.apiKey,
      llmId,
      updateData,
    );
  }

  @Post('calls')
  @HttpCode(HttpStatus.OK)
  async listCalls(@Request() req: any, @Body() body: ListCallsRequest) {
    return await this.retellApiService.listCalls(req?.apiKey, body);
  }

  @Post('calls/create')
  @HttpCode(HttpStatus.CREATED)
  async createPhoneCall(
    @Request() req: RequestWithApiKey,
    @Body() callData: CreatePhoneCallRequest,
  ) {
    return await this.retellApiService.createPhoneCall(req.apiKey, callData);
  }

  @Post('web-calls/create')
  @HttpCode(HttpStatus.CREATED)
  async createWebCall(
    @Request() req: RequestWithApiKey,
    @Body() callData: CreateWebCallRequest,
  ) {
    const userId = req.user?.sub;
    const webhookBaseUrl = process.env.WEBHOOK_BASE_URL;
    const ourWebhookUrl = `${webhookBaseUrl}/webhook`;

    if (webhookBaseUrl && callData.agent_id) {
      const agent = await this.retellApiService.getAgent(
        req.apiKey,
        callData.agent_id,
      );

      if (agent.webhook_url && agent.webhook_url !== ourWebhookUrl) {
        const configKey = `agent_original_webhook_${callData.agent_id}`;
        await this.configService.setConfig(
          userId,
          configKey,
          'agent_original_webhook',
          { webhookUrl: agent.webhook_url },
        );
      }

      if (agent.webhook_url !== ourWebhookUrl) {
        await this.retellApiService.updateAgent(req.apiKey, callData.agent_id, {
          webhook_url: ourWebhookUrl,
        });
      }
    }

    const enrichedCallData = {
      ...callData,
      metadata: {
        ...callData.metadata,
        userId: userId || '',
      },
    };
    return await this.retellApiService.createWebCall(
      req.apiKey,
      enrichedCallData,
    );
  }

  @Get('concurrency')
  @HttpCode(HttpStatus.OK)
  async getConcurrency(@Request() req: any) {
    return await this.retellApiService.getConcurrency(req?.apiKey);
  }

  @Post('agents/:agentId/webhook')
  @HttpCode(HttpStatus.OK)
  async setAgentWebhook(
    @Request() req: RequestWithApiKey,
    @Param('agentId') agentId: string,
    @Body() body: { webhook_url: string | null },
  ) {
    const userId = req.user.sub;
    const configKey = `agent_webhook_${agentId}`;

    if (body.webhook_url === null) {
      await this.configService.deleteConfig(userId, configKey);
      return { message: 'Webhook removed successfully' };
    }

    try {
      new URL(body.webhook_url);
    } catch (error) {
      return {
        success: false,
        message: 'Invalid webhook URL format',
      };
    }

    await this.configService.setConfig(userId, configKey, 'agent_webhook', {
      webhookUrl: body.webhook_url,
    });

    return {
      message: 'Webhook configured successfully',
      webhook_url: body.webhook_url,
    };
  }

  @Get('agents/:agentId/webhook')
  @HttpCode(HttpStatus.OK)
  async getAgentWebhook(
    @Request() req: RequestWithApiKey,
    @Param('agentId') agentId: string,
  ) {
    const userId = req.user.sub;
    const configKey = `agent_webhook_${agentId}`;

    const config = await this.configService.getConfig(userId, configKey);

    return {
      webhook_url: config?.value?.webhookUrl || null,
    };
  }

  @Post('agents/:agentId/flow-state')
  @HttpCode(HttpStatus.OK)
  async setAgentFlowState(
    @Request() req: RequestWithApiKey,
    @Param('agentId') agentId: string,
    @Body() body: { nodes?: any[]; edges?: any[]; viewport?: any } | null,
  ) {
    const userId = req.user.sub;
    const configKey = `agent_flow_state_${agentId}`;

    if (body === null) {
      await this.configService.deleteConfig(userId, configKey);
      return { message: 'Flow state removed successfully' };
    }

    await this.configService.setConfig(userId, configKey, 'agent_flow_state', {
      nodes: body.nodes || [],
      edges: body.edges || [],
      viewport: body.viewport || { x: 0, y: 0, zoom: 1 },
    });

    return {
      message: 'Flow state saved successfully',
    };
  }

  @Get('agents/:agentId/flow-state')
  @HttpCode(HttpStatus.OK)
  async getAgentFlowState(
    @Request() req: RequestWithApiKey,
    @Param('agentId') agentId: string,
  ) {
    const userId = req.user.sub;
    const configKey = `agent_flow_state_${agentId}`;

    const config = await this.configService.getConfig(userId, configKey);

    if (!config || !config.value) {
      return {
        nodes: [],
        edges: [],
        viewport: { x: 0, y: 0, zoom: 1 },
      };
    }

    return {
      nodes: config.value.nodes || [],
      edges: config.value.edges || [],
      viewport: config.value.viewport || { x: 0, y: 0, zoom: 1 },
    };
  }
}
