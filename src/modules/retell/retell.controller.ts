import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Request,
  HttpStatus,
  HttpCode,
  Param,
} from '@nestjs/common';
import { RetellApiService, ListCallsRequest } from './retell-api.service';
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

  @Get('call/:callId')
  @HttpCode(HttpStatus.OK)
  async getCall(@Request() req: any, @Param('callId') callId: string) {
    return await this.retellApiService.getCall(req?.apiKey, callId);
  }

  @Get('agents')
  async getAgents(@Request() req: RequestWithApiKey) {
    return await this.retellApiService.getAgents(req.apiKey);
  }

  @Post('calls')
  @HttpCode(HttpStatus.OK)
  async listCalls(@Request() req: any, @Body() body: ListCallsRequest) {
    return await this.retellApiService.listCalls(req?.apiKey, body);
  }

  @Get('concurrency')
  @HttpCode(HttpStatus.OK)
  async getConcurrency(@Request() req: any) {
    return await this.retellApiService.getConcurrency(req?.apiKey);
  }
}
