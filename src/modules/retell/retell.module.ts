import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';

import { RetellApiService } from './retell-api.service';
import { RetellController } from './retell.controller';
import { ConfigModule } from '../config/config.module';

@Module({
  imports: [HttpModule, ConfigModule],
  controllers: [RetellController],
  providers: [RetellApiService],
  exports: [RetellApiService],
})
export class RetellModule {}
