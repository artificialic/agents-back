import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';

import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';
import { BalanceService } from './balance.service';
import { UsersModule } from '../users/users.module';
import { TransactionHistoryModule } from '../transaction-history/transaction-history.module';

@Module({
  imports: [HttpModule, UsersModule, TransactionHistoryModule],
  controllers: [PaymentsController],
  providers: [PaymentsService, BalanceService],
  exports: [PaymentsService, BalanceService],
})
export class PaymentsModule {}
