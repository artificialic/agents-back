import { Schema, Document } from 'mongoose';
import * as mongoose from 'mongoose';

export interface Config extends Document {
  userId: mongoose.Types.ObjectId;
  key: string;
  type: string;
  value: any;
  metadata?: any;
  createdAt: Date;
  updatedAt: Date;
}

export const ConfigSchema = new Schema<Config>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    key: {
      type: String,
      required: true,
      index: true,
    },
    type: {
      type: String,
      required: true,
      index: true,
    },
    value: {
      type: Schema.Types.Mixed,
      required: true,
    },
    metadata: {
      type: Schema.Types.Mixed,
      required: false,
    },
  },
  {
    timestamps: true,
  },
);

// Unique compound index for userId and key
ConfigSchema.index({ userId: 1, key: 1 }, { unique: true });
