import mongoose, { Document, Model, Schema } from 'mongoose';

export interface IBusinessLocation extends Document {
  businessId: mongoose.Types.ObjectId;
  name: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  isPrimary: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const BusinessLocationSchema = new Schema<IBusinessLocation>({
  businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
  name: { type: String, required: true },
  address: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  postalCode: { type: String, required: true },
  isPrimary: { type: Boolean, default: false },
}, { timestamps: true });

const BusinessLocation: Model<IBusinessLocation> =
  mongoose.models.BusinessLocation ||
  mongoose.model<IBusinessLocation>('BusinessLocation', BusinessLocationSchema);
export default BusinessLocation;
