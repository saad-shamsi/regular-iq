import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import Document from "@/lib/models/Document";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    const user = await User.findById(session.userId).lean();
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Fix: Safely access businessId with type guard
    const businessId = (user as any).businessId;
    if (!businessId) {
      return NextResponse.json({
        totalItems: 0,
        completed: 0,
        expiring: 0,
        overdue: 0,
        complianceScore: 0,
      });
    }

    const documents = await Document.find({ businessId }).lean();

    const now = new Date();
    const thirtyDaysLater = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    const totalItems = documents.length;
    
    const completed = documents.filter((doc: any) => 
      doc.status === "completed" || doc.completed === true
    ).length;
    
    const overdue = documents.filter((doc: any) => {
      if (doc.status === "completed" || doc.completed === true) return false;
      const dueDate = doc.dueDate || doc.expiryDate;
      return dueDate && new Date(dueDate) < now;
    }).length;
    
    const expiring = documents.filter((doc: any) => {
      if (doc.status === "completed" || doc.completed === true) return false;
      const dueDate = doc.dueDate || doc.expiryDate;
      return dueDate && new Date(dueDate) >= now && new Date(dueDate) <= thirtyDaysLater;
    }).length;

    const complianceScore = totalItems > 0 
      ? Math.round((completed / totalItems) * 100) 
      : 0;

    return NextResponse.json({
      totalItems,
      completed,
      expiring,
      overdue,
      complianceScore,
    });
    
  } catch (error) {
    console.error("Compliance stats error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}