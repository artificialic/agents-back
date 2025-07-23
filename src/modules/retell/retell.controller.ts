import {
  Controller,
  Get,
  UseGuards,
  Request,
  HttpStatus,
  HttpCode,
  Param,
} from '@nestjs/common';
import { RetellApiService } from './retell-api.service';
import { AuthGuard } from '../auth/auth.guard';

@Controller('retell')
export class RetellController {
  constructor(private readonly retellApiService: RetellApiService) {}

  @UseGuards(AuthGuard)
  @Get('phone-numbers')
  @HttpCode(HttpStatus.OK)
  async getPhoneNumbers(@Request() req: any) {
    return await this.retellApiService.listPhoneNumbers(req?.apiKey);
  }

  @UseGuards(AuthGuard)
  @Get('call/:callId')
  @HttpCode(HttpStatus.OK)
  async getCall(@Request() req: any, @Param('callId') callId: string) {
    return await this.retellApiService.getCall(req?.apiKey, callId);
  }
}
