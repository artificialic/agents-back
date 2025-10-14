import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Request,
  HttpStatus,
  HttpException,
} from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { BalanceService, RechargeRequest } from './balance.service';
import { AuthGuard } from '../auth/auth.guard';
import { UsersService } from '../users/users.service';
import { TransactionHistoryService } from '../transaction-history/transaction-history.service';
import { generateHash } from './hash.util';
import { Types } from 'mongoose';
import * as mongoose from 'mongoose';

interface CreatePaymentSourceDto {
  cardNumber: string;
  expiryMonth: string;
  expiryYear: string;
  cvc: string;
  cardHolder: string;
}

interface CreateTransactionDto {
  amount: number;
}

@Controller('payments')
export class PaymentsController {
  constructor(
    private readonly paymentsService: PaymentsService,
    private readonly usersService: UsersService,
    private readonly balanceService: BalanceService,
    private readonly transactionHistoryService: TransactionHistoryService,
  ) {}

  @UseGuards(AuthGuard)
  @Get('balance')
  async getBalance(@Request() req: any) {
    return await this.balanceService.getBalance(req.user.sub);
  }

  @UseGuards(AuthGuard)
  @Post('balance/recharge')
  async rechargeBalance(@Request() req: any, @Body() body: RechargeRequest) {
    const amount = Number(body.amount);

    if (isNaN(amount) || !isFinite(amount)) {
      throw new HttpException(
        'Amount must be a valid number',
        HttpStatus.BAD_REQUEST,
      );
    }

    return await this.balanceService.rechargeBalance(req.user.sub, amount);
  }

  @UseGuards(AuthGuard)
  @Post('payment-source')
  async createPaymentSource(
    @Request() req: any,
    @Body() body: CreatePaymentSourceDto,
  ) {
    const { cardNumber, expiryMonth, expiryYear, cvc, cardHolder } = body;

    const resultCreateCard = await this.paymentsService.createCardToken({
      number: cardNumber,
      exp_month: expiryMonth,
      exp_year: expiryYear,
      cvc: cvc,
      card_holder: cardHolder,
    });

    if (!resultCreateCard.success) {
      console.log(`Failed to create card token:`);
      console.log(JSON.stringify(resultCreateCard, null, 2));
      return {
        success: false,
        error: 'Failed to create card token',
        details: resultCreateCard,
      };
    }

    if (resultCreateCard?.status !== 'CREATED') {
      console.log(`Card token creation not completed:`);
      console.log(JSON.stringify(resultCreateCard, null, 2));
      return {
        success: false,
        error: 'Card token not created',
        details: resultCreateCard,
      };
    }

    const getToken = await this.paymentsService.getMerchantInfo();

    if (!resultCreateCard.data?.id) {
      console.log(`Card token ID is missing:`);
      console.log(JSON.stringify(resultCreateCard, null, 2));
      return {
        success: false,
        error: 'Card token ID is missing',
      };
    }

    const resultPaymentSource = await this.paymentsService.createPaymentSource({
      type: 'CARD',
      token: resultCreateCard.data.id,
      customer_email: req.user.email,
      acceptance_token: getToken?.data?.presigned_acceptance.acceptance_token!,
    });

    if (!resultPaymentSource.success) {
      console.log(`Failed to create payment source:`);
      console.log(JSON.stringify(resultPaymentSource, null, 2));
      return {
        success: false,
        error: 'Failed to create payment source',
        details: resultPaymentSource,
      };
    }

    if (!resultPaymentSource.data) {
      console.log(`Payment source data is missing:`);
      console.log(JSON.stringify(resultPaymentSource, null, 2));
      return {
        success: false,
        error: 'Failed to create payment source or data is missing',
        result: resultPaymentSource,
      };
    }

    try {
      const updatedUser = await this.usersService.updateClient(req.user.sub, {
        paymentSource: resultPaymentSource.data,
      } as any);

      return {
        success: true,
        paymentSource: resultPaymentSource.data,
        user: updatedUser,
      };
    } catch (error) {
      console.error('Failed to update user with payment source:', error);
      console.log(`Payment source created:`);
      console.log(JSON.stringify(resultPaymentSource, null, 2));
      return {
        success: true,
        paymentSource: resultPaymentSource.data,
        warning: 'Payment source created but user update failed',
        error: error.message,
      };
    }
  }

  @UseGuards(AuthGuard)
  @Post('transaction')
  async createTransaction(
    @Request() req: any,
    @Body() body: CreateTransactionDto,
  ) {
    const { amount } = body;
    const USD_TO_COP_RATE = 4000;

    const user = await this.usersService.findById(req.user.sub);

    if (!user) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }

    if (!user.paymentSource) {
      throw new HttpException(
        'User does not have a payment source configured',
        HttpStatus.BAD_REQUEST,
      );
    }

    const reference = new Types.ObjectId().toString();
    const amountInCents = amount * 100;
    const currency = 'COP';
    const integrityKey = process.env.WOMPI_INTEGRITY_KEY!;

    const hash = await generateHash({
      reference,
      amount: amountInCents,
      currency,
      integrityKey,
    });

    if (!hash) {
      throw new HttpException(
        'Failed to generate hash',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    const transaction = await this.paymentsService.createTransaction({
      amount_in_cents: amountInCents,
      currency,
      signature: hash,
      customer_email: req.user.email,
      payment_method: {
        installments: 1,
      },
      reference,
      payment_source_id: user.paymentSource.id,
    });

    if (!transaction.success) {
      throw new HttpException(
        'Failed to create transaction',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Convert COP to USD and update balance
    const amountInUSD = amount / USD_TO_COP_RATE;

    try {
      await this.transactionHistoryService.create({
        userId: new mongoose.Types.ObjectId(req.user.sub),
        wompiTransactionId: transaction.data.id,
        reference,
        amountCOP: amount,
        amountUSD: amountInUSD,
        exchangeRate: USD_TO_COP_RATE,
        status: 'completed',
        paymentMethod: 'CARD',
        wompiResponse: transaction.data,
      });

      await this.balanceService.rechargeBalance(req.user.sub, amountInUSD);

      return {
        success: true,
        transaction: transaction.data,
        balanceUpdated: true,
        historyRecorded: true,
        amountCOP: amount,
        amountUSD: amountInUSD,
      };
    } catch (error: any) {
      try {
        await this.transactionHistoryService.create({
          userId: new mongoose.Types.ObjectId(req.user.sub),
          wompiTransactionId: transaction.data.id,
          reference,
          amountCOP: amount,
          amountUSD: amountInUSD,
          exchangeRate: USD_TO_COP_RATE,
          status: 'failed',
          paymentMethod: 'CARD',
          wompiResponse: transaction.data,
        });
      } catch (historyError) {
        console.error('Failed to save transaction history:', historyError);
      }

      return {
        success: true,
        transaction: transaction.data,
        balanceUpdated: false,
        historyRecorded: false,
        warning: 'Transaction successful but post-processing failed',
        error: error.message,
        amountCOP: amount,
        amountUSD: amountInUSD,
      };
    }
  }
}
