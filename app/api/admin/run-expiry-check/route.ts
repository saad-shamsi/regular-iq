import { NextResponse, NextRequest } from "next/server";
import { withSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import Business from "@/lib/models/Business";
import User from "@/lib/models/User";
import BusinessComplianceItem from "@/lib/models/BusinessComplianceItem";
import { enqueueEmail } from "@/lib/queue";

export async function POST(req: NextRequest) {
  return withSession(req, new NextResponse(), async (nodeReq: any) => {
    try {
      const sessionUserRole = nodeReq.session?.role;

      if (sessionUserRole !== "superadmin" && sessionUserRole !== "owner") {
        return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
      }

      await dbConnect();

      // Find all compliance items expiring within the next 30 days
      const thirtyDaysFromNow = new Date();
      thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

      const today = new Date();

      const itemsToAlert = await BusinessComplianceItem.find({
        status: { $in: ["active", "expiring_soon", "missing", "expired"] },
        expiryDate: { $lte: thirtyDaysFromNow },
      })
        .populate("businessId", "name ownerId")
        .populate("regulationId", "title");

      let scanned = 0;
      let alertsQueued = 0;

      for (const item of itemsToAlert) {
        scanned++;
        
        // Ensure business and owner exist
        const business = item.businessId as any;
        if (!business) continue;

        const owner = await User.findById(business.ownerId);
        if (!owner) continue;

        // Calculate days remaining
        const expiryDate = new Date(item.expiryDate);
        const diffTime = expiryDate.getTime() - today.getTime();
        const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        // Queue BullMQ job
        await enqueueEmail("send-alert", {
          to: owner.email,
          subject: `Action Required: ${item.regulationId.title} is expiring soon`,
          itemName: item.regulationId.title,
          daysRemaining: daysRemaining,
          businessName: business.name,
        });

        alertsQueued++;
        
        // Update item status to expiring_soon if not already expired
        if (daysRemaining > 0 && item.status === "active") {
           item.status = "expiring_soon";
           await item.save();
        } else if (daysRemaining <= 0) {
           item.status = "expired";
           await item.save();
        }
      }

      return NextResponse.json({
        success: true,
        data: {
          scanned,
          alertsQueued,
        },
      });
    } catch (error: any) {
      console.error("Run expiry check error:", error);
      return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
    }
  });
}
