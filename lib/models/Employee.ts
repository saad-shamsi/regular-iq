import mongoose, { Schema } from "mongoose";

const CertificationSchema = new Schema(
  {
    certificationName: { type: String, required: true },
    expiryDate: { type: Date, default: null },
    documentId: { type: Schema.Types.ObjectId, ref: "Document", default: null },
    status: {
      type: String,
      enum: ["active", "expiring_soon", "expired", "missing"],
      default: "missing",
    },
    requiredByLaw: { type: Boolean, default: false },   // ✅ new field
  },
  { timestamps: true }
);

const EmployeeSchema = new Schema(
  {
    businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true },
    name: { type: String, required: true },
    email: { type: String, default: null },
    roleTitle: { type: String, default: null },
    certifications: [CertificationSchema],
  },
  { timestamps: true }
);

export const Employee = mongoose.models.Employee || mongoose.model("Employee", EmployeeSchema);