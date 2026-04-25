import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import BusinessComplianceItem from "@/lib/models/BusinessComplianceItem";

type PatchBody = {
  documentId?: string | null;
  status?: "pending" | "active" | "expiring_soon" | "expired" | "completed";
  expiryDate?: string | null;
};

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!Types.ObjectId.isValid(params.id)) {
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    }

    await dbConnect();
    const item = await BusinessComplianceItem.findById(params.id).lean();
    const regulation = Array.isArray(item) ? item[0] : item;

    if (!regulation) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json({
      regulation: {
        _id: String(regulation._id),
        title: regulation.title,
        description: regulation.description,
        category: regulation.category,
        jurisdiction: regulation.jurisdiction,
        status: regulation.status,
        expiryDate: regulation.expiryDate || null,
        documentId: regulation.documentId || null,
      },
    });
  } catch (error) {
    console.error("GET regulation error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!Types.ObjectId.isValid(params.id)) {
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    }

    const body = (await req.json()) as PatchBody;
    const { documentId, status, expiryDate } = body;

    await dbConnect();

    const update: Record<string, any> = {};
    if (documentId !== undefined) update.documentId = documentId;
    if (status !== undefined) update.status = status;
    if (expiryDate !== undefined) {
      update.expiryDate = expiryDate ? new Date(expiryDate) : null;
    }

    const updated = await BusinessComplianceItem.findByIdAndUpdate(
      params.id,
      { $set: update },
      { new: true }
    ).lean();
    const regulation = Array.isArray(updated) ? updated[0] : updated;

    if (!regulation) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      regulation: {
        _id: String(regulation._id),
        title: regulation.title,
        description: regulation.description,
        category: regulation.category,
        jurisdiction: regulation.jurisdiction,
        status: regulation.status,
        expiryDate: regulation.expiryDate || null,
        documentId: regulation.documentId || null,
      },
    });
  } catch (error) {
    console.error("PATCH regulation error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}