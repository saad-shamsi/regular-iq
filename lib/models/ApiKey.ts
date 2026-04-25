import mongoose, { Document, Model, Schema } from 'mongoose';

export interface IApiKey extends Document {
  businessId: mongoose.Types.ObjectId;
  keyHash: string;
  label: string;
  lastUsedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const ApiKeySchema = new Schema<IApiKey>({
  businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
  keyHash: { type: String, required: true },
  label: { type: String, required: true },
  lastUsedAt: { type: Date, default: null },
}, { timestamps: true });

const ApiKey: Model<IApiKey> =
  mongoose.models.ApiKey ||
  mongoose.model<IApiKey>('ApiKey', ApiKeySchema);
export default ApiKey;
