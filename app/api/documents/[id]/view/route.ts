import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import Document from "@/lib/models/Document";
import fs from "fs";
import path from "path";

const VIEWABLE_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const doc = await Document.findById(params.id);
    if (!doc) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    const normalizedFilePath = String(doc.filePath).replace(/^[/\\]+/, "");
    const absolutePath = path.join(process.cwd(), "public", normalizedFilePath);
    if (!fs.existsSync(absolutePath)) {
      return NextResponse.json({ error: "File not found on server" }, { status: 404 });
    }

    const fileBuffer = fs.readFileSync(absolutePath);
    const headers = new Headers();
    headers.set("Content-Type", doc.mimeType);

    if (VIEWABLE_MIME_TYPES.includes(doc.mimeType)) {
      headers.set("Content-Disposition", `inline; filename="${doc.fileName}"`);
    } else {
      headers.set("Content-Disposition", `attachment; filename="${doc.fileName}"`);
    }

    headers.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0");
    headers.set("Pragma", "no-cache");
    headers.set("Expires", "0");

    return new NextResponse(fileBuffer, { status: 200, headers });
  } catch (error) {
    console.error("View document error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}