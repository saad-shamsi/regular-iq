import mongoose, { Document, Model, Schema } from 'mongoose';

export interface ISystemMetrics extends Document {
  key: string;
  value: number;
  updatedAt: Date;
}

const SystemMetricsSchema = new Schema<ISystemMetrics>({
  key: { type: String, required: true, unique: true },
  value: { type: Number, default: 0 },
  updatedAt: { type: Date, default: Date.now },
});

const SystemMetrics: Model<ISystemMetrics> =
  mongoose.models.SystemMetrics ||
  mongoose.model<ISystemMetrics>('SystemMetrics', SystemMetricsSchema);
export default SystemMetrics;
