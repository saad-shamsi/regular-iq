import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from '@/lib/session';
import dbConnect from '@/lib/mongodb';
import User from '@/lib/models/User';
import { Employee } from '@/lib/models/Employee';
import { parse } from 'csv-parse/sync';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const user = await User.findById(session.userId).lean();
    if (!user?.businessId) {
      return NextResponse.json({ error: 'Business not found' }, { status: 400 });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File;
    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const csvText = await file.text();
    const records = parse(csvText, { columns: true, skip_empty_lines: true });

    const employees = await Employee.insertMany(
      records.map((r: any) => ({
        businessId: user.businessId,
        name: r.name,
        email: r.email || null,
        roleTitle: r.roleTitle || r.role || null,
        certifications: [],
      }))
    );

    return NextResponse.json({ success: true, count: employees.length });
  } catch (error) {
    console.error('CSV import error:', error);
    return NextResponse.json({ error: 'Import failed' }, { status: 500 });
  }
}