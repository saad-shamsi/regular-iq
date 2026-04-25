import mongoose, { Document, Model, Schema } from 'mongoose';

export interface IUser extends Document {
  email: string;
  fullName: string;
  passwordHash: string;
  role: 'owner' | 'manager' | 'viewer' | 'superadmin';
  status: 'pending' | 'active' | 'suspended' | 'invited';
  businessId?: mongoose.Types.ObjectId | null;
  phone?: string | null;                     // ✅ new
  personalAddress?: string | null;           // ✅ new
  otpHash: string | null;
  otpExpiry: Date | null;
  otpAttempts: number;
  emailVerified: Date | null;
  image: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  fullName: { type: String, required: true },
  passwordHash: { type: String, required: true },
  role: {
    type: String,
    enum: ['owner', 'manager', 'viewer', 'superadmin'],
    default: 'owner',
  },
  status: {
    type: String,
    enum: ['pending', 'active', 'suspended', 'invited'],
    default: 'pending',
  },
  businessId: { type: Schema.Types.ObjectId, ref: 'Business', default: null },
  phone: { type: String, default: null },               // ✅ new
  personalAddress: { type: String, default: null },     // ✅ new
  otpHash: { type: String, default: null },
  otpExpiry: { type: Date, default: null },
  otpAttempts: { type: Number, default: 0 },
  emailVerified: { type: Date, default: null },
  image: { type: String, default: null },
}, { timestamps: true });

const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
export default User;