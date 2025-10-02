import {
  Controller,
  Get,
  Param,
  UseGuards,
  Request,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import * as mongoose from 'mongoose';
import { TransactionHistoryService } from './transaction-history.service';
import { AuthGuard } from '../auth/auth.guard';
import { RequestWithUser } from '../../types/auth.types';

@Controller('transaction-history')
@UseGuards(AuthGuard)
export class TransactionHistoryController {
  constructor(
    private readonly transactionHistoryService: TransactionHistoryService,
  ) {}

  private getUserIdFromRequest(req: RequestWithUser): mongoose.Types.ObjectId {
    return new mongoose.Types.ObjectId(req.user.sub);
  }

  @Get('by-user')
  async getTransactionHistory(@Request() req: RequestWithUser) {
    const userId = this.getUserIdFromRequest(req);
    return await this.transactionHistoryService.findByUser(userId);
  }

  @Get('by-user/:userId')
  async getTransactionsByUserId(@Param('userId') userId: string) {
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      throw new HttpException('Invalid user ID', HttpStatus.BAD_REQUEST);
    }

    const userObjectId = new mongoose.Types.ObjectId(userId);
    return await this.transactionHistoryService.findByUser(userObjectId);
  }

  @Get(':id')
  async getTransactionById(
    @Request() req: RequestWithUser,
    @Param('id') transactionId: string,
  ) {
    const userId = this.getUserIdFromRequest(req);

    if (!mongoose.Types.ObjectId.isValid(transactionId)) {
      throw new HttpException('Invalid transaction ID', HttpStatus.BAD_REQUEST);
    }

    const transaction = await this.transactionHistoryService.findById(
      transactionId,
      userId,
    );

    if (!transaction) {
      throw new HttpException('Transaction not found', HttpStatus.NOT_FOUND);
    }

    return transaction;
  }
}
