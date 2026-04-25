import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import Business from "@/lib/models/Business";
import { Employee } from "@/lib/models/Employee";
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

    await dbConnect();
    const user = await User.findById(session.userId).lean();
    if (!user?.businessId) {
      return NextResponse.json({ employees: [] });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";

    const query: any = { businessId: user.businessId };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { roleTitle: { $regex: search, $options: "i" } },
      ];
    }

    const employees = await Employee.find(query).sort({ name: 1 }).lean();
    return NextResponse.json({ employees });
  } catch (error) {
    console.error("GET /api/employees error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const user = await User.findById(session.userId).lean();
    if (!user?.businessId) {
      return NextResponse.json({ error: "Business not found" }, { status: 400 });
    }

    const business = await Business.findById(user.businessId).lean();
    if (!business) {
      return NextResponse.json({ error: "Business not found" }, { status: 400 });
    }

    const body = await req.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const roleTitle = typeof body.roleTitle === "string" ? body.roleTitle.trim() : "";

    if (!name || !roleTitle) {
      return NextResponse.json({ error: "Name and role are required" }, { status: 400 });
    }

    // Log business state before normalization
    console.log("[POST /api/employees] Raw business.state:", business.state);

    const state = normalizeStateToFullName(business.state || "");
    console.log("[POST /api/employees] Normalized state:", state);

    if (!state) {
      return NextResponse.json(
        { error: "Business state is missing. Please complete onboarding location details." },
        { status: 400 }
      );
    }

    const stateRules = (complianceRules as any)[state];
    if (!stateRules) {
      const availableStates = Object.keys(complianceRules).join(", ");
      console.error(`State "${state}" not found. Available: ${availableStates}`);
      return NextResponse.json(
        { error: `Compliance rules not found for state: ${state}` },
        { status: 400 }
      );
    }

    console.log("[POST /api/employees] State rules found. Checking employee_certifications...");
    const employeeCerts = stateRules.employee_certifications;
    if (!employeeCerts) {
      console.error(`No employee_certifications object for state ${state}`);
      return NextResponse.json(
        { error: `No certification definitions for state: ${state}` },
        { status: 400 }
      );
    }

    console.log("[POST /api/employees] Available roles in dataset:", Object.keys(employeeCerts));
    console.log("[POST /api/employees] Requested roleTitle:", roleTitle);

    const roleCertifications = employeeCerts[roleTitle] || [];
    console.log(`[POST /api/employees] Found ${roleCertifications.length} certification(s) for role "${roleTitle}"`);

    const certifications = roleCertifications.map((cert: any) => {
      console.log("   - Certification title:", cert.title, "requirementLevel:", cert.requirementLevel);
      return {
        certificationName: cert.title,
        status: "missing",
        requiredByLaw: cert.requirementLevel === "mandatory",
      };
    });

    // If no certifications found, log a warning but still create employee
    if (certifications.length === 0) {
      console.warn(`No certifications found for role "${roleTitle}" in state "${state}"`);
    }

    const employee = await Employee.create({
      businessId: user.businessId,
      name,
      email: email || null,
      roleTitle,
      certifications,
    });

    console.log("[POST /api/employees] Employee created with certifications:", certifications);

    return NextResponse.json({ success: true, employee });
  } catch (error) {
    console.error("POST /api/employees error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Employee ID required" }, { status: 400 });
    }

    await dbConnect();
    await Employee.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/employees error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}