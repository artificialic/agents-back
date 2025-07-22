import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';

import { BillingController } from './billing.controller';
import { BillingService } from './billing.service';
import { UsersModule } from '../users/users.module';
import { CallsModule } from '../calls/calls.module';

@Module({
  imports: [HttpModule, UsersModule, CallsModule],
  controllers: [BillingController],
  providers: [BillingService],
  exports: [BillingService],
})
export class BillingModule {}
