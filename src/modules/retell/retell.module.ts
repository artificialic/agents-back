import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';

import { RetellApiService } from './retell-api.service';
import { RetellController } from './retell.controller';

@Module({
  imports: [HttpModule],
  controllers: [RetellController],
  providers: [RetellApiService],
  exports: [RetellApiService],
})
export class RetellModule {}
