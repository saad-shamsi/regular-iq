import mongoose, { Document, Model, Schema } from "mongoose";

export type ConversationMessageRole = "user" | "assistant";

export interface IConversationMessage {
  role: ConversationMessageRole;
  content: string;
  timestamp: Date;
}

export interface IConversation extends Document {
  businessId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  role: string;
  messages: IConversationMessage[];
  createdAt: Date;
  updatedAt: Date;
}

const ConversationMessageSchema = new Schema<IConversationMessage>(
  {
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const ConversationSchema = new Schema<IConversation>(
  {
    businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    role: { type: String, required: true },
    messages: { type: [ConversationMessageSchema], default: [] },
  },
  { timestamps: true }
);

ConversationSchema.index({ businessId: 1, updatedAt: -1 });
ConversationSchema.index({ businessId: 1, userId: 1, updatedAt: -1 });

const Conversation: Model<IConversation> =
  mongoose.models.Conversation ||
  mongoose.model<IConversation>("Conversation", ConversationSchema);

export default Conversation;
