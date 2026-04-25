import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import Business from "@/lib/models/Business";
import BusinessComplianceItem from "@/lib/models/BusinessComplianceItem";
import complianceRules from "@/lib/compliance-rules.json";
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
    console.log("[API][business/onboarding] POST start");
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
    console.log("[API][business/onboarding] payload received", body);

    const businessName = typeof body.businessName === "string" ? body.businessName.trim() : "";
    const businessType = typeof body.businessType === "string" ? body.businessType : "restaurant";
    const restaurantSubtype = typeof body.restaurantSubtype === "string" ? body.restaurantSubtype.trim() : "";
    const address = typeof body.address === "string" ? body.address.trim() : "";
    const city = typeof body.city === "string" ? body.city.trim() : "";
    const state = normalizeStateToFullName(typeof body.state === "string" ? body.state : "");
    const postalCode = typeof body.postalCode === "string" ? body.postalCode.trim() : "";
    const employeeCount = VALID_EMPLOYEE_COUNTS.has(body.employeeCount) ? body.employeeCount : "1_5";
    const servesAlcohol = Boolean(body.servesAlcohol);
    const hasDelivery = Boolean(body.hasDelivery);
    const hasDineIn = body.hasDineIn !== undefined ? Boolean(body.hasDineIn) : true;

    console.log("[API][business/onboarding] normalized fields", {
      businessName,
      businessType,
      restaurantSubtype,
      address,
      city,
      state,
      postalCode,
      employeeCount,
      servesAlcohol,
      hasDelivery,
      hasDineIn,
    });

    if (!businessName) {
      return NextResponse.json({ error: "Business name is required" }, { status: 400 });
    }
    if (!restaurantSubtype) {
      return NextResponse.json({ error: "Restaurant category is required" }, { status: 400 });
    }
    if (!address || !city || !state || !postalCode) {
      return NextResponse.json({ error: "Complete location information is required" }, { status: 400 });
    }

    const stateConfig = (complianceRules as any)[state];
    if (!stateConfig) {
      console.error("[API][business/onboarding] compliance config missing for state", state);
      return NextResponse.json({ error: `Compliance configuration missing for state: ${state}` }, { status: 400 });
    }

    const updatePayload = {
      name: businessName,
      businessType,
      restaurantSubtype,
      address,
      city,
      state,
      postalCode,
      employeeCount,
      servesAlcohol,
      hasDelivery,
      hasDineIn,
      onboardingCompleted: true,
      onboardingStep: 4,
    };
    console.log("[API][business/onboarding] update payload", updatePayload);

    const business = await Business.findByIdAndUpdate(
      user.businessId,
      {
        $set: updatePayload,
      },
      { new: true, runValidators: true }
    );

    if (!business) {
      console.error("[API][business/onboarding] business update returned null");
      return NextResponse.json({ error: "Business update failed" }, { status: 500 });
    }

    console.log("[API][business/onboarding] business updated", {
      id: String(business._id),
      name: business.name,
      state: business.state,
      restaurantSubtype: business.restaurantSubtype,
      address: business.address,
      city: business.city,
      postalCode: business.postalCode,
      employeeCount: business.employeeCount,
      servesAlcohol: business.servesAlcohol,
      hasDelivery: business.hasDelivery,
      hasDineIn: business.hasDineIn,
    });

    const stateRules = stateConfig.business_permits || [];
    const federalRules = [
      {
        title: "Employer Identification Number (EIN)",
        summary: "Federal tax ID required for all businesses with employees.",
        category: "tax",
        jurisdiction: "federal",
        renewalPeriod: null,
      },
      {
        title: "Fair Labor Standards Act (FLSA) Compliance",
        summary: "Federal law establishing minimum wage, overtime pay, and child labor standards.",
        category: "labour",
        jurisdiction: "federal",
        renewalPeriod: null,
      },
    ];

    const allRules = [...federalRules, ...stateRules];

    for (const rule of allRules) {
      let applies = true;
      if (rule.appliesIf) {
        if (rule.appliesIf.servesAlcohol !== undefined && rule.appliesIf.servesAlcohol !== servesAlcohol) {
          applies = false;
        }
        if (rule.appliesIf.restaurantSubtype && !rule.appliesIf.restaurantSubtype.includes(restaurantSubtype)) {
          applies = false;
        }
        if (rule.appliesIf.employeeCountMin) {
          const count = parseInt(employeeCount?.split("_")[0] || "0");
          if (count < rule.appliesIf.employeeCountMin) applies = false;
        }
      }
      if (applies) {
        await BusinessComplianceItem.create({
          businessId: business._id,
          title: rule.title,
          description: rule.summary,
          category: rule.category,
          jurisdiction: rule.jurisdiction,
          status: "pending",
        });
      }
    }

    return NextResponse.json({ success: true, businessId: String(business._id) });
  } catch (error) {
    console.error("Onboarding error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}