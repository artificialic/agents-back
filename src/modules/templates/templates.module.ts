import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { TemplatesController } from './templates.controller';
import { TemplatesService } from './templates.service';
import { templateSchema } from './template.model';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: 'Template', schema: templateSchema }]),
  ],
  controllers: [TemplatesController],
  providers: [TemplatesService],
  exports: [TemplatesService],
})
export class TemplatesModule {}
