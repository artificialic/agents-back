import * as mongoose from 'mongoose';

export const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    workspaceId: { type: String, required: false },
    phone: { type: String, required: false },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    apiKey: { type: String, required: false },
    balance: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    billingConfig: {
      multiplier: {
        type: Number,
        required: true,
        default: 1.5,
        min: 1.0,
      },
    },
    paymentSource: {
      type: {
        id: {
          type: Number,
          required: true,
        },
        public_data: {
          type: {
            last_four: {
              type: String,
              required: true,
            },
            exp_month: {
              type: String,
              required: true,
            },
            exp_year: {
              type: String,
              required: true,
            },
            card_holder: {
              type: String,
              required: true,
            },
          },
          required: true,
        },
      },
      required: false,
    },
  },
  {
    versionKey: false,
    timestamps: true,
  },
);

userSchema.index({ email: 1 });
userSchema.index({ workspaceId: 1 });
userSchema.index({ 'billingConfig.multiplier': 1 });

export interface User extends mongoose.Document {
  _id: string;
  firstName: string;
  email: string;
  password: string;
  workspaceId?: string;
  phone?: string;
  role: 'user' | 'admin';
  apiKey?: string;
  balance: number;
  billingConfig: {
    multiplier: number;
  };
  paymentSource?: {
    id: number;
    public_data: {
      last_four: string;
      exp_month: string;
      exp_year: string;
      card_holder: string;
    };
  };
}
