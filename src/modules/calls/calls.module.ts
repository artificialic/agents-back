import { Module } from '@nestjs/common';

import { CallsController } from './calls.controller';
import { CallsService } from './calls.service';
import { RetellService } from './retell.service';
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [HttpModule],
  controllers: [CallsController],
  providers: [CallsService, RetellService],
  exports: [RetellService, CallsService],
})
export class CallsModule {}
