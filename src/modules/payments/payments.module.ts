import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';

import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';
import { UsersModule } from '../users/users.module';
import { BalanceModule } from '../balance/balance.module';
import { TransactionHistoryModule } from '../transaction-history/transaction-history.module';

@Module({
  imports: [HttpModule, UsersModule, BalanceModule, TransactionHistoryModule],
  controllers: [PaymentsController],
  providers: [PaymentsService],
  exports: [PaymentsService],
})
export class PaymentsModule {}
