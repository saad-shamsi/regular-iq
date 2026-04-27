import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import Document from "@/lib/models/Document";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession();
    if (!session?.userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await dbConnect();
    const user = await User.findById(session.userId).lean();
    if (!user?.businessId) return NextResponse.json({ error: "Business not found" }, { status: 404 });

    const doc = await Document.findOne({ _id: params.id, businessId: user.businessId }).lean();
    if (!doc) return NextResponse.json({ error: "Document not found" }, { status: 404 });

    const d = doc as any;
    return NextResponse.json({
      documentId: d._id,
      validationStatus: d.validationStatus,
      validationMessage: d.validationMessage,
      aiValidated: d.aiValidated,
      extractedData: d.extractedData || null,
      expiryDate: d.expiryDate || null,
    });
  } catch (error) {
    console.error("Validation status error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
