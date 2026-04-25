import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import Business from "@/lib/models/Business";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const user = await User.findById(session.userId).lean();
    if (!user?.businessId) {
      return NextResponse.json({ error: "Business not found" }, { status: 404 });
    }

    const business = await Business.findById(user.businessId).lean();
    if (!business) {
      return NextResponse.json({ error: "Business not found" }, { status: 404 });
    }

    return NextResponse.json({
      business: {
        _id: business._id,
        name: business.name,
        businessType: business.businessType,
        restaurantSubtype: business.restaurantSubtype || "",
        address: business.address || "",
        city: business.city || "",
        state: business.state || "",
        postalCode: business.postalCode || "",
        employeeCount: business.employeeCount || "1_5",
        servesAlcohol: business.servesAlcohol ?? false,
        hasDelivery: business.hasDelivery ?? false,
        hasDineIn: business.hasDineIn ?? true,
        onboardingCompleted: business.onboardingCompleted || false,
      },
    });
  } catch (error) {
    console.error("GET /api/businesses error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}