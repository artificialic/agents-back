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
} from '@nestjs/common';
import {
  RetellApiService,
  ListCallsRequest,
  Agent,
  RetellLLM,
  PhoneNumber,
  ImportPhoneNumberRequest,
  SetupSmsWebhookRequest,
  CreatePhoneCallRequest,
  CreateAgentRequest,
} from './retell-api.service';
import { AuthGuard } from '../auth/auth.guard';
import { Request as ExpressRequest } from 'express';

interface RequestWithApiKey extends ExpressRequest {
  apiKey?: string;
}

@Controller('retell')
@UseGuards(AuthGuard)
export class RetellController {
  constructor(private readonly retellApiService: RetellApiService) {}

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

  @Get('llm/:llmId')
  @HttpCode(HttpStatus.OK)
  async getRetellLLM(
    @Request() req: RequestWithApiKey,
    @Param('llmId') llmId: string,
  ) {
    return await this.retellApiService.getRetellLLM(req.apiKey, llmId);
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

  @Get('concurrency')
  @HttpCode(HttpStatus.OK)
  async getConcurrency(@Request() req: any) {
    return await this.retellApiService.getConcurrency(req?.apiKey);
  }
}
