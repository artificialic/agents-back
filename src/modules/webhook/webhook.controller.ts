import { Controller, Post, Body, HttpStatus, HttpCode } from '@nestjs/common';
import { WebhookService, WebhookEvent } from './webhook.service';

@Controller()
export class WebhookController {
  constructor(private readonly webhookService: WebhookService) {}

  @Post('webhook')
  @HttpCode(HttpStatus.NO_CONTENT)
  async handleWebhook(@Body() body: WebhookEvent): Promise<void> {
    await this.webhookService.handleWebhookEvent(body);
  }

  @Post('webhook/agent')
  @HttpCode(HttpStatus.NO_CONTENT)
  async handleWebhookAgent(@Body() body: WebhookEvent): Promise<void> {
    await this.webhookService.handleWebhookEvent(body, 'webhook/agent');
  }
}
