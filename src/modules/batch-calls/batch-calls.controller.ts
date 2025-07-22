import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  BatchCallsService,
  CreateBatchCallRequest,
} from './batch-calls.service';
import { AuthGuard } from '../auth/auth.guard';
import { RequestWithApiKey } from '../../types/global';

@Controller('batch-calls')
@UseGuards(AuthGuard)
export class BatchCallsController {
  constructor(private readonly batchCallsService: BatchCallsService) {}

  @Get()
  async getBatchCalls(@Request() req: RequestWithApiKey) {
    return await this.batchCallsService.getBatchCalls(req.apiKey);
  }

  @Post()
  async createBatchCall(
    @Request() req: RequestWithApiKey,
    @Body() body: CreateBatchCallRequest,
  ) {
    return await this.batchCallsService.createBatchCall(req.apiKey, body);
  }
}
