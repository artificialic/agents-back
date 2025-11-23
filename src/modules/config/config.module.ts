import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigSchema } from './config.model';
import { ConfigService } from './config.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: 'Config', schema: ConfigSchema }]),
  ],
  providers: [ConfigService],
  exports: [ConfigService],
})
export class ConfigModule {}
