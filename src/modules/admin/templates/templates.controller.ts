import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Query,
} from '@nestjs/common';
import * as mongoose from 'mongoose';
import { TemplatesService, CreateTemplateRequest } from './templates.service';
import { AuthGuard } from '../../auth/auth.guard';

@Controller('templates')
@UseGuards(AuthGuard)
export class TemplatesController {
  constructor(private readonly templatesService: TemplatesService) {}

  @Post()
  async createTemplate(@Body() body: CreateTemplateRequest) {
    return await this.templatesService.create(body);
  }

  @Get()
  async getTemplates(@Query('agentId') agentId?: string) {
    if (agentId) {
      return await this.templatesService.findByAgentId(agentId);
    }
    return await this.templatesService.findAll();
  }

  @Get(':templateId')
  async getTemplateById(@Param('templateId') templateId: string) {
    const templateObjectId = new mongoose.Types.ObjectId(templateId);
    return await this.templatesService.findById(templateObjectId);
  }

  @Put(':templateId')
  async updateTemplate(
    @Param('templateId') templateId: string,
    @Body() body: Partial<CreateTemplateRequest>,
  ) {
    const templateObjectId = new mongoose.Types.ObjectId(templateId);
    return await this.templatesService.update(templateObjectId, body);
  }

  @Delete(':templateId')
  async deleteTemplate(@Param('templateId') templateId: string) {
    const templateObjectId = new mongoose.Types.ObjectId(templateId);
    const deleted = await this.templatesService.delete(templateObjectId);
    return { deleted };
  }
}
