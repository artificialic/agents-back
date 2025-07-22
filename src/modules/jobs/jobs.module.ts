import { Module } from '@nestjs/common';
import { JobsService } from './jobs.service';
import { BillingModule } from '../billing/billing.module';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [BillingModule, UsersModule],
  providers: [JobsService],
})
export class JobsModule {}
