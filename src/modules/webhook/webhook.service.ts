import { Injectable, Logger } from '@nestjs/common';

export interface WebhookEvent {
  event: 'call_started' | 'call_ended' | 'call_analyzed';
  call: {
    call_id: string;
    [key: string]: any;
  };
}

@Injectable()
export class WebhookService {
  private readonly logger = new Logger(WebhookService.name);

  async handleWebhookEvent(webhookData: WebhookEvent): Promise<void> {
    const { event, call } = webhookData;

    switch (event) {
      case 'call_started':
        this.logger.log(`Call started event received: ${call.call_id}`);
        await this.handleCallStarted(call);
        break;

      case 'call_ended':
        this.logger.log(`Call ended event received: ${call.call_id}`);
        await this.handleCallEnded(call);
        break;

      case 'call_analyzed':
        this.logger.log(`Call analyzed event received: ${call.call_id}`);
        await this.handleCallAnalyzed(call);
        break;

      default:
        this.logger.warn(`Received an unknown event: ${event}`);
    }
  }

  private async handleCallStarted(call: any): Promise<void> {
    // TODO: Actualizar estado del campaign call a 'working' si es necesario
    this.logger.debug(`Processing call_started for ${call.call_id}`, call);
  }

  private async handleCallEnded(call: any): Promise<void> {
    // TODO: Actualizar estado del campaign call y datos de la llamada
    this.logger.debug(`Processing call_ended for ${call.call_id}`, call);
  }

  private async handleCallAnalyzed(call: any): Promise<void> {
    // TODO: Guardar análisis de la llamada si es necesario
    this.logger.debug(`Processing call_analyzed for ${call.call_id}`, call);
  }
}
