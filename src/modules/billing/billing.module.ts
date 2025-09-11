import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';

import { BillingController } from './billing.controller';
import { BillingService } from './billing.service';
import { UsersModule } from '../users/users.module';
import { RetellModule } from '../retell/retell.module';

@Module({
  imports: [HttpModule, UsersModule, RetellModule],
  controllers: [BillingController],
  providers: [BillingService],
  exports: [BillingService],
})
export class BillingModule {}
