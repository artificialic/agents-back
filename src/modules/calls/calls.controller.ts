import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  Request,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { CallsService } from './calls.service';
import { RetellService, ListCallsRequest } from './retell.service';
import { AuthGuard } from '../auth/auth.guard';

@Controller('calls')
export class CallsController {
  constructor(
    private readonly callsService: CallsService,
    private readonly retellService: RetellService,
  ) {}

  @UseGuards(AuthGuard)
  @Post()
  @HttpCode(HttpStatus.OK)
  async find(@Request() req: any, @Body() body: ListCallsRequest) {
    const calls = await this.callsService.find(req?.apiKey, body);
    return calls;
  }

  @UseGuards(AuthGuard)
  @Get('concurrency')
  @HttpCode(HttpStatus.OK)
  async getConcurrency(@Request() req: any) {
    return await this.retellService.getConcurrency(req?.apiKey);
  }
}
