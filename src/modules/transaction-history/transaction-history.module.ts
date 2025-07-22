import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { TransactionHistoryController } from './transaction-history.controller';
import { TransactionHistoryService } from './transaction-history.service';
import { transactionHistorySchema } from './transaction-history.model';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'TransactionHistory', schema: transactionHistorySchema },
    ]),
  ],
  controllers: [TransactionHistoryController],
  providers: [TransactionHistoryService],
  exports: [TransactionHistoryService],
})
export class TransactionHistoryModule {}
