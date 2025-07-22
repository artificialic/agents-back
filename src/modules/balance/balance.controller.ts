import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Request,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { BalanceService, RechargeRequest } from './balance.service';
import { AuthGuard } from '../auth/auth.guard';
import { RequestWithApiKey, RequestWithUser } from '../../types/auth.types';

@Controller('balance')
@UseGuards(AuthGuard)
export class BalanceController {
  constructor(private readonly balanceService: BalanceService) {}

  @Get()
  async getBalance(@Request() req: RequestWithApiKey) {
    return await this.balanceService.getBalance(req.user.sub);
  }

  @Post('recharge')
  async rechargeBalance(
    @Request() req: RequestWithUser,
    @Body() body: RechargeRequest,
  ) {
    const amount = Number(body.amount);

    if (isNaN(amount) || !isFinite(amount)) {
      throw new HttpException(
        'Amount must be a valid number',
        HttpStatus.BAD_REQUEST,
      );
    }

    return await this.balanceService.rechargeBalance(req.user.sub, amount);
  }
}
