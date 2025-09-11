import * as mongoose from 'mongoose';

export const templateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    agentId: { type: String, required: true },
    filePath: { type: String, required: true },
  },
  {
    versionKey: false,
    timestamps: true,
  },
);

templateSchema.index({ agentId: 1 });
templateSchema.index({ name: 1, agentId: 1 });

export interface Template extends mongoose.Document {
  _id: string;
  name: string;
  agentId: string;
  filePath: string;
  createdAt: Date;
  updatedAt: Date;
}
