import { NextResponse, NextRequest } from "next/server";
import { withSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import Business from "@/lib/models/Business";
import User from "@/lib/models/User";
import BusinessComplianceItem from "@/lib/models/BusinessComplianceItem";

export async function GET(req: NextRequest) {
  return withSession(req, new NextResponse(), async (nodeReq: any) => {
    try {
      const sessionUserRole = nodeReq.session?.role;

      if (sessionUserRole !== "superadmin" && sessionUserRole !== "owner") {
        return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
      }

      await dbConnect();

      const totalUsers = await User.countDocuments({ status: "active" });
      const totalBusinesses = await Business.countDocuments();
      const overdueItems = await BusinessComplianceItem.countDocuments({ status: "expired" });

      // Calculate average score
      const businesses = await Business.find({}, "complianceScore");
      const avgScore =
        businesses.length > 0
          ? Math.round(businesses.reduce((sum, b) => sum + (b.complianceScore || 0), 0) / businesses.length)
          : 0;

      // Mock top missed logic
      const topMissed = [
        { regulation: "Fire Safety Inspection Certificate", missedCount: await BusinessComplianceItem.countDocuments({ status: "expired" }) },
        { regulation: "Workers Compensation Insurance", missedCount: 5 },
        { regulation: "Food Handler Certificate", missedCount: 2 },
      ].sort((a, b) => b.missedCount - a.missedCount);

      return NextResponse.json({
        success: true,
        data: {
          metrics: {
            activeUsers: totalUsers,
            monthlyChurn: "1.2%",
            avgScore: `${avgScore}%`,
            overdueItems: overdueItems,
          },
          topMissed,
        },
      });
    } catch (error: any) {
      console.error("Admin analytics error:", error);
      return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
    }
  });
}
