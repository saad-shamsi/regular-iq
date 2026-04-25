import mongoose, { Document, Model, Schema } from 'mongoose';

export interface IAlertSent extends Document {
  businessId: mongoose.Types.ObjectId;
  complianceItemId: mongoose.Types.ObjectId | null;
  employeeId: mongoose.Types.ObjectId | null;
  certificationName: string | null;
  title: string | null;
  message: string | null;
  channel: 'email';
  recipientEmail: string;
  daysBeforeExpiry: number;
  status: 'sent' | 'failed' | 'retrying';
  resendMessageId: string | null;
  sentAt: Date;
}

const AlertSentSchema = new Schema<IAlertSent>({
  businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
  complianceItemId: { type: Schema.Types.ObjectId, ref: 'BusinessComplianceItem', default: null },
  employeeId: { type: Schema.Types.ObjectId, ref: 'Employee', default: null },
  certificationName: { type: String, default: null },
  title: { type: String, default: null },
  message: { type: String, default: null },
  channel: { type: String, enum: ['email'], default: 'email' },
  recipientEmail: { type: String, required: true },
  daysBeforeExpiry: { type: Number, required: true },
  status: { type: String, enum: ['sent', 'failed', 'retrying'], default: 'sent' },
  resendMessageId: { type: String, default: null },
  sentAt: { type: Date, default: Date.now },
});

AlertSentSchema.index({ businessId: 1, sentAt: -1 });

const AlertSent: Model<IAlertSent> =
  mongoose.models.AlertSent ||
  mongoose.model<IAlertSent>('AlertSent', AlertSentSchema);
export default AlertSent;
