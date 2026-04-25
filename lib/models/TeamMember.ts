import mongoose, { Document, Model, Schema } from 'mongoose';

export interface ITeamMember extends Document {
  businessId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  role: 'owner' | 'manager' | 'viewer';
  invitedAt: Date;
  acceptedAt: Date | null;
}

const TeamMemberSchema = new Schema<ITeamMember>({
  businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  role: { type: String, enum: ['owner', 'manager', 'viewer'], required: true },
  invitedAt: { type: Date, default: Date.now },
  acceptedAt: { type: Date, default: null },
}, { timestamps: true });

TeamMemberSchema.index({ businessId: 1, userId: 1 }, { unique: true });

const TeamMember: Model<ITeamMember> =
  mongoose.models.TeamMember ||
  mongoose.model<ITeamMember>('TeamMember', TeamMemberSchema);
export default TeamMember;
