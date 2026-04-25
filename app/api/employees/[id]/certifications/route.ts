import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import { Employee } from "@/lib/models/Employee";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }   // ✅ changed from employeeId to id
) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { certificationId, documentId, status, expiryDate } = await req.json();

    await dbConnect();
    const employee = await Employee.findById(params.id);   // ✅ using params.id
    if (!employee) {
      return NextResponse.json({ error: "Employee not found" }, { status: 404 });
    }

    const cert = employee.certifications.id(certificationId);
    if (!cert) {
      return NextResponse.json({ error: "Certification not found" }, { status: 404 });
    }

    if (documentId !== undefined) cert.documentId = documentId;
    if (status) cert.status = status;
    if (expiryDate) cert.expiryDate = new Date(expiryDate);

    await employee.save();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PATCH certification error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}