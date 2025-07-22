import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as mongoose from 'mongoose';

import { CampaignCall } from './campaign-call.model';
import { RetellService } from './retell.service';
import { CampaignsService } from '../campaigns/campaigns.service';

export interface ContactData {
  toNumber: string;
  fullName: string;
}

export interface AddContactsRequest {
  contacts: ContactData[];
}

@Injectable()
export class CampaignCallsService {
  constructor(
    @InjectModel('CampaignCall')
    private readonly campaignCallModel: Model<CampaignCall>,
    private readonly retellService: RetellService,
    private readonly campaignsService: CampaignsService,
  ) {}

  async addContactsToCampaign(
    campaignId: mongoose.Types.ObjectId,
    contactsData: ContactData[],
  ): Promise<CampaignCall[]> {
    const callsToCreate = contactsData.map((contact) => ({
      campaignId,
      toNumber: contact.toNumber,
      fullName: contact.fullName,
      status: 'pending' as const,
    }));

    return await this.campaignCallModel.insertMany(callsToCreate);
  }

  async findByCampaign(
    campaignId: mongoose.Types.ObjectId,
  ): Promise<CampaignCall[]> {
    return this.campaignCallModel
      .find({ campaignId })
      .sort({ createdAt: -1 })
      .exec();
  }

  async processCallsForCampaign(
    campaignId: mongoose.Types.ObjectId,
    apiKey: string,
  ): Promise<{ processed: number; errors: number; results: any[] }> {
    // Buscar la campaign para obtener agentId y fromNumber
    const campaign = await this.campaignsService.findById(campaignId);
    if (!campaign) {
      throw new Error('Campaign not found');
    }

    // Obtener contactos pendientes
    const pendingCalls = await this.campaignCallModel
      .find({ campaignId, status: 'pending' })
      .exec();

    let processed = 0;
    let errors = 0;
    const results: any[] = [];

    for (const call of pendingCalls) {
      try {
        // Marcar como 'working'
        await this.campaignCallModel.findByIdAndUpdate(call._id, {
          status: 'working',
        });

        // Crear llamada en Retell AI usando datos de la campaign
        const retellResponse = await this.retellService.createPhoneCall(
          apiKey,
          {
            from_number: campaign.fromNumber,
            to_number: call.toNumber,
            override_agent_id: campaign.agentId,
            override_agent_version: 1,
            metadata: {
              campaignId: campaignId.toString(),
              callId: call._id.toString(),
            },
            retell_llm_dynamic_variables: {
              customer_name: call.fullName,
            },
          },
        );

        // Actualizar con datos de Retell AI
        await this.campaignCallModel.findByIdAndUpdate(call._id, {
          status: 'done',
          callId: retellResponse.call_id,
          processedAt: new Date(),
        });

        results.push({
          campaignCallId: call._id,
          retellCallId: retellResponse.call_id,
          status: 'success',
          toNumber: call.toNumber,
        });

        processed++;
      } catch (error: any) {
        // Marcar como 'failed'
        await this.campaignCallModel.findByIdAndUpdate(call._id, {
          status: 'failed',
        });

        results.push({
          campaignCallId: call._id,
          status: 'error',
          error: error.message,
          toNumber: call.toNumber,
        });

        errors++;
      }
    }

    return { processed, errors, results };
  }
}
