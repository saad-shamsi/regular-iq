import { NextResponse, NextRequest } from "next/server";
import { withSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import Business from "@/lib/models/Business";
import User from "@/lib/models/User";

export async function GET(req: NextRequest) {
  return withSession(req, new NextResponse(), async (nodeReq: any) => {
    try {
      const sessionUserRole = nodeReq.session?.role;

      if (sessionUserRole !== "superadmin" && sessionUserRole !== "owner") {
        return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
      }

      await dbConnect();

      const businesses = await Business.find({})
        .populate("ownerId", "fullName email")
        .sort({ createdAt: -1 });

      const formattedCustomers = businesses.map((b) => ({
        id: b._id.toString(),
        name: b.name,
        owner: (b.ownerId as any)?.fullName || "Unknown",
        email: (b.ownerId as any)?.email || "Unknown",
        plan: b.plan,
        mrr: b.plan === "professional" ? 149 : b.plan === "business" ? 79 : 29, // basic mock MRR
        score: b.complianceScore,
        signupDate: new Date(b.createdAt).toLocaleDateString(),
        status: b.onboardingCompleted ? "active" : "onboarding",
      }));

      return NextResponse.json({ success: true, data: formattedCustomers });
    } catch (error: any) {
      console.error("Admin customers error:", error);
      return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
    }
  });
}
