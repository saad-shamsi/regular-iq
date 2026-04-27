import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import Business from "@/lib/models/Business";
import BusinessComplianceItem from "@/lib/models/BusinessComplianceItem";
import { generateComplianceChecklist, BusinessProfile } from "@/lib/compliance-engine";
import { usStates } from "@/lib/us-states";

const VALID_EMPLOYEE_COUNTS = new Set(["1_5", "6_20", "21_50", "50_plus"]);

function normalizeStateToFullName(value: string) {
  const v = (value || "").trim();
  if (!v) return "";
  const byName = usStates.find((s) => s.name.toLowerCase() === v.toLowerCase());
  if (byName) return byName.name;
  const byCode = usStates.find((s) => s.code.toLowerCase() === v.toLowerCase());
  if (byCode) return byCode.name;
  return v;
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const user = await User.findById(session.userId);
    if (!user || !user.businessId) {
      return NextResponse.json({ error: "Business not found" }, { status: 404 });
    }

    const body = await req.json();

    // Normalize & validate inputs
    const businessName = typeof body.businessName === "string" ? body.businessName.trim() : "";
    const restaurantSubtype = typeof body.restaurantSubtype === "string" ? body.restaurantSubtype.trim() : "";
    const address = typeof body.address === "string" ? body.address.trim() : "";
    const city = typeof body.city === "string" ? body.city.trim() : "";
    const state = normalizeStateToFullName(typeof body.state === "string" ? body.state : "");
    const postalCode = typeof body.postalCode === "string" ? body.postalCode.trim() : "";
    const employeeCount = VALID_EMPLOYEE_COUNTS.has(body.employeeCount) ? body.employeeCount : "1_5";
    const servesAlcohol = Boolean(body.servesAlcohol);
    const hasDelivery = Boolean(body.hasDelivery);
    const hasDineIn = body.hasDineIn !== undefined ? Boolean(body.hasDineIn) : true;
    const hasCatering = Boolean(body.hasCatering);
    const hasOutdoorSeating = Boolean(body.hasOutdoorSeating);
    const hasDriveThrough = Boolean(body.hasDriveThrough);
    const hasUnder18Workers = Boolean(body.hasUnder18Workers);
    const is24Hours = Boolean(body.is24Hours);
    const seatingCapacity = typeof body.seatingCapacity === "number" ? body.seatingCapacity : null;
    const phoneNumber = typeof body.phoneNumber === "string" ? body.phoneNumber.trim() : null;
    const existingDocuments: string[] = Array.isArray(body.existingDocuments) ? body.existingDocuments : [];
    const alertChannel = ["email", "sms", "both"].includes(body.alertChannel) ? body.alertChannel : "email";
    const alertDays: number[] = Array.isArray(body.alertDays) ? body.alertDays.filter((d: any) => typeof d === "number") : [90, 60, 30, 14, 7, 1];

    // Branches
    const branches = Array.isArray(body.branches)
      ? body.branches.map((b: any) => ({
          name: (b.name || "").trim(),
          address: (b.address || "").trim(),
          city: (b.city || "").trim(),
          state: normalizeStateToFullName(b.state || ""),
          postalCode: (b.postalCode || "").trim(),
        })).filter((b: any) => b.name)
      : [];

    // Validation
    if (!businessName) return NextResponse.json({ error: "Business name is required" }, { status: 400 });
    if (!restaurantSubtype) return NextResponse.json({ error: "Restaurant category is required" }, { status: 400 });
    if (!address || !city || !state || !postalCode) return NextResponse.json({ error: "Complete location is required" }, { status: 400 });
    if (!state) return NextResponse.json({ error: "State is required" }, { status: 400 });

    // Build profile for compliance engine
    const profile: BusinessProfile = {
      restaurantSubtype,
      state,
      city,
      employeeCount,
      servesAlcohol,
      hasDelivery,
      hasDineIn,
      hasCatering,
      hasOutdoorSeating,
      hasDriveThrough,
      hasUnder18Workers,
      is24Hours,
      seatingCapacity,
    };

    // Update business
    const business = await Business.findByIdAndUpdate(
      user.businessId,
      {
        $set: {
          name: businessName,
          businessType: "restaurant",
          restaurantSubtype,
          address,
          city,
          state,
          postalCode,
          country: "US",
          employeeCount,
          servesAlcohol,
          hasDelivery,
          hasDineIn,
          hasCatering,
          hasOutdoorSeating,
          hasDriveThrough,
          hasUnder18Workers,
          is24Hours,
          seatingCapacity,
          phoneNumber,
          branches,
          isHQ: true,
          onboardingCompleted: true,
          onboardingStep: 6,
          onboardingData: { existingDocuments, alertChannel },
          alertPreferences: {
            emailEnabled: alertChannel === "email" || alertChannel === "both",
            smsEnabled: alertChannel === "sms" || alertChannel === "both",
            alertDays,
          },
        },
      },
      { new: true, runValidators: true }
    );

    if (!business) return NextResponse.json({ error: "Business update failed" }, { status: 500 });

    // Generate compliance checklist
    const checklistItems = generateComplianceChecklist(profile);

    // Delete old items for this business (fresh re-generation)
    await BusinessComplianceItem.deleteMany({ businessId: business._id });

    // Create all checklist items
    const itemsToCreate = checklistItems.map((item) => {
      const isSelfReported = existingDocuments.includes(item.key) || existingDocuments.includes(item.title);
      return {
        businessId: business._id,
        title: item.title,
        description: item.description,
        category: item.category,
        jurisdiction: item.jurisdiction,
        status: isSelfReported ? "self_reported" : "pending",
        isMandatory: item.isMandatory,
        isSelfReported,
        renewalPeriod: item.renewalPeriod,
        guideUrl: item.guideUrl,
        guideCost: item.guideCost,
        guideProcess: item.guideProcess,
        penaltyInfo: item.penaltyInfo,
        completedAt: isSelfReported ? new Date() : null,
      };
    });

    await BusinessComplianceItem.insertMany(itemsToCreate);

    // Calculate initial compliance score
    const totalItems = itemsToCreate.length;
    const completedItems = itemsToCreate.filter(i => i.isSelfReported || i.status === "completed").length;
    const complianceScore = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

    await Business.findByIdAndUpdate(business._id, { $set: { complianceScore } });

    return NextResponse.json({
      success: true,
      businessId: String(business._id),
      complianceScore,
      totalItems,
      mandatoryItems: itemsToCreate.filter(i => i.isMandatory).length,
      completedItems,
    });
  } catch (error) {
    console.error("Onboarding error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}