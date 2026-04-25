import mongoose, { Document, Model, Schema } from 'mongoose';

export interface IRegulation extends Document {
  title: string;
  plainEnglishSummary: string;
  fullExplanation: string;
  category: 'health_safety' | 'licence' | 'labour' | 'fire' | 'tax' | 'food_safety' | 'other';
  jurisdictionLevel: 'federal' | 'state' | 'local';
  jurisdictionState: string | null;
  jurisdictionCity: string | null;
  applicableBusinessTypes: string[];
  applicableConditions: Record<string, unknown>;
  typicalPenaltyMin: number | null;
  typicalPenaltyMax: number | null;
  renewalPeriodDays: number | null;
  sourceUrl: string;
  isActive: boolean;
  enrichedByAi: boolean;
  rawSourceText: string;
  createdAt: Date;
  updatedAt: Date;
}

const RegulationSchema = new Schema<IRegulation>({
  title: { type: String, required: true },
  plainEnglishSummary: { type: String, default: '' },
  fullExplanation: { type: String, default: '' },
  category: {
    type: String,
    enum: ['health_safety', 'licence', 'labour', 'fire', 'tax', 'food_safety', 'other'],
    required: true,
  },
  jurisdictionLevel: { type: String, enum: ['federal', 'state', 'local'], required: true },
  jurisdictionState: { type: String, default: null },
  jurisdictionCity: { type: String, default: null },
  applicableBusinessTypes: { type: [String], default: [] },
  applicableConditions: { type: Schema.Types.Mixed, default: {} },
  typicalPenaltyMin: { type: Number, default: null },
  typicalPenaltyMax: { type: Number, default: null },
  renewalPeriodDays: { type: Number, default: null },
  sourceUrl: { type: String, required: true },
  isActive: { type: Boolean, default: true },
  enrichedByAi: { type: Boolean, default: false },
  rawSourceText: { type: String, default: '' },
}, { timestamps: true });

RegulationSchema.index({ jurisdictionLevel: 1, jurisdictionState: 1, applicableBusinessTypes: 1 });

const Regulation: Model<IRegulation> =
  mongoose.models.Regulation ||
  mongoose.model<IRegulation>('Regulation', RegulationSchema);
export default Regulation;
