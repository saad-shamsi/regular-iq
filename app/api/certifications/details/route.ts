import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import Business from "@/lib/models/Business";
import complianceRules from "@/lib/compliance-rules.json";
import { usStates } from "@/lib/us-states";

function normalizeStateToFullName(value: string) {
  const v = (value || "").trim();
  if (!v) return "";
  const byName = usStates.find((s) => s.name.toLowerCase() === v.toLowerCase());
  if (byName) return byName.name;
  const byCode = usStates.find((s) => s.code.toLowerCase() === v.toLowerCase());
  if (byCode) return byCode.name;
  return v;
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const stateParam = searchParams.get("state");
    const role = searchParams.get("role");
    const certificationName = searchParams.get("certification");

    if (!stateParam || !role || !certificationName) {
      return NextResponse.json({ error: "Missing required parameters" }, { status: 400 });
    }

    // Optionally verify business access
    await dbConnect();
    const user = await User.findById(session.userId).lean();
    if (!user?.businessId) {
      return NextResponse.json({ error: "Business not found" }, { status: 404 });
    }

    const state = normalizeStateToFullName(stateParam);
    const stateRules = (complianceRules as any)[state];
    if (!stateRules) {
      return NextResponse.json({ error: "State not found in compliance rules" }, { status: 404 });
    }

    const roleCertifications = stateRules.employee_certifications?.[role] || [];
    const certification = roleCertifications.find(
      (cert: any) => cert.title === certificationName
    );

    if (!certification) {
      return NextResponse.json({ error: "Certification not found" }, { status: 404 });
    }

    return NextResponse.json({ certification });
  } catch (error) {
    console.error("GET /api/certifications/details error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}