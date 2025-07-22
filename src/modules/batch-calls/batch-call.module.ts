import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';

import { BatchCallsController } from './batch-calls.controller';
import { BatchCallsService } from './batch-calls.service';

@Module({
  imports: [HttpModule],
  controllers: [BatchCallsController],
  providers: [BatchCallsService],
  exports: [BatchCallsService],
})
export class BatchCallsModule {}
