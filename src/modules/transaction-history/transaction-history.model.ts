import * as mongoose from 'mongoose';

export const transactionHistorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    wompiTransactionId: { type: String, required: true },
    reference: { type: String, required: true, unique: true },
    amountCOP: { type: Number, required: true },
    amountUSD: { type: Number, required: true },
    exchangeRate: { type: Number, required: true, default: 4000 },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed'],
      default: 'pending',
    },
    type: {
      type: String,
      enum: ['recharge'],
      default: 'recharge',
    },
    paymentMethod: { type: String, required: false },
    wompiResponse: { type: mongoose.Schema.Types.Mixed, required: false },
  },
  {
    versionKey: false,
    timestamps: true,
  },
);

transactionHistorySchema.index({ userId: 1 });
transactionHistorySchema.index({ status: 1 });
transactionHistorySchema.index({ userId: 1, status: 1 });
transactionHistorySchema.index({ wompiTransactionId: 1 });
transactionHistorySchema.index({ reference: 1 });

export interface TransactionHistory extends mongoose.Document {
  _id: string;
  userId: mongoose.Types.ObjectId;
  wompiTransactionId: string;
  reference: string;
  amountCOP: number;
  amountUSD: number;
  exchangeRate: number;
  status: 'pending' | 'completed' | 'failed';
  type: 'recharge';
  paymentMethod?: string;
  wompiResponse?: any;
  createdAt: Date;
  updatedAt: Date;
}
