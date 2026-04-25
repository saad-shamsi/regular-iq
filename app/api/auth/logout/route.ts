import { NextResponse, NextRequest } from "next/server";
import { withSession } from "@/lib/session";

export async function POST(req: NextRequest) {
  return withSession(req, new NextResponse(), async (nodeReq: any) => {
    return new Promise<NextResponse>((resolve) => {
      if (!nodeReq.session) {
        resolve(NextResponse.json({ error: "No session found" }, { status: 400 }));
        return;
      }

      nodeReq.session.destroy((err: any) => {
        if (err) {
          console.error("Logout error:", err);
          resolve(NextResponse.json({ error: "Logout failed" }, { status: 500 }));
        } else {
          const response = NextResponse.json({ success: true });
          response.cookies.delete("connect.sid");
          resolve(response);
        }
      });
    });
  });
}