import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { AgentsService } from './agents.service';
import { AuthGuard } from '../auth/auth.guard';
import { Request as ExpressRequest } from 'express';

interface RequestWithApiKey extends ExpressRequest {
  apiKey?: string;
}

@Controller('agents')
@UseGuards(AuthGuard)
export class AgentsController {
  constructor(private readonly agentsService: AgentsService) {}

  @Get()
  async getAgents(@Request() req: RequestWithApiKey) {
    return await this.agentsService.getAgents(req.apiKey);
  }
}
