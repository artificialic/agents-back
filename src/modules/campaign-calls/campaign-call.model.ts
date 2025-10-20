import * as mongoose from 'mongoose';

export const campaignCallSchema = new mongoose.Schema(
  {
    campaignId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Campaign',
      required: true,
    },
    toNumber: { type: String, required: true },
    dynamicVariables: { type: Object, required: false },
    callAnalysis: { type: Object, required: false },
    retellWebhookData: { type: Object, required: false },
    status: {
      type: String,
      enum: ['pending', 'working', 'done', 'failed'],
      default: 'pending',
    },
    callStatus: { type: String, required: false },
    cost: { type: Number, required: false },
    callId: { type: String, required: false },
    processedAt: { type: Date, required: false },
  },
  {
    versionKey: false,
    timestamps: true,
  },
);

campaignCallSchema.index({ campaignId: 1 });
campaignCallSchema.index({ status: 1 });
campaignCallSchema.index({ campaignId: 1, status: 1 });
campaignCallSchema.index({ campaignId: 1, callStatus: 1 });

export interface CampaignCall extends mongoose.Document {
  _id: string;
  campaignId: mongoose.Types.ObjectId;
  toNumber: string;
  dynamicVariables?: object;
  callAnalysis?: object;
  retellWebhookData?: object;
  status: 'pending' | 'working' | 'done' | 'failed';
  callStatus?: string;
  cost?: number;
  callId?: string;
  processedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
