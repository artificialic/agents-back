import * as mongoose from 'mongoose';

export const campaignSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    agentId: { type: String, required: true },
    fromNumber: { type: String, required: true },
    status: {
      type: String,
      enum: ['draft', 'active', 'paused', 'completed'],
      default: 'active',
    },
    description: { type: String, required: false },
  },
  {
    versionKey: false,
    timestamps: true,
  },
);

campaignSchema.index({ owner: 1 });
campaignSchema.index({ status: 1 });
campaignSchema.index({ owner: 1, status: 1 });

export interface Campaign extends mongoose.Document {
  _id: string;
  name: string;
  owner: mongoose.Types.ObjectId;
  agentId: string;
  fromNumber: string;
  status: 'draft' | 'active' | 'paused' | 'completed';
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}
