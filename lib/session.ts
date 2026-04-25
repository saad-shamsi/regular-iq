import session from "express-session";
import MongoStore from "connect-mongo";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import dbConnect from "./mongodb";

// --- Configuration ---
const sessionOptions = {
  secret: process.env.SESSION_SECRET || "riq_super_secret_dev_key",
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: process.env.MONGODB_URI || "mongodb://localhost:27017/regulariq",
    collectionName: "sessions",
  }),
  cookie: {
    maxAge: 1000 * 60 * 60 * 24 * 7, // 1 week
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    path: "/",
  },
};

const expressSessionMiddleware = session(sessionOptions);

/**
 * Helper to run the express-session middleware inside Next.js 14 App Router App Route handlers.
 * It mocks the Request/Response objects to allow express-session to attach req.session
 * and set cookies, which we then extract and apply to the NextResponse.
 */
export async function withSession(req: NextRequest, res: NextResponse, action: (req: any, res: any) => Promise<NextResponse>) {
  const nodeReq: any = {
    headers: {
      cookie: req.headers.get("cookie") || "",
    },
    url: req.url || "/",
    method: req.method || "GET",
    originalUrl: req.url || "/",
  };
  
  const headers: Record<string, string[]> = {};
  const nodeRes: any = {
    setHeader: (name: string, value: string | string[]) => {
      const key = name.toLowerCase();
      if (!headers[key]) headers[key] = [];
      if (Array.isArray(value)) headers[key].push(...value);
      else headers[key].push(value);
    },
    getHeader: (name: string) => {
      const vals = headers[name.toLowerCase()];
      if (!vals) return undefined;
      return vals.length === 1 ? vals[0] : vals;
    },
    end: () => {},
    writeHead: (statusCode: number, obj?: any) => {
      if (obj) {
        Object.keys(obj).forEach(k => nodeRes.setHeader(k, obj[k]));
      }
    },
  };

  await new Promise((resolve) => {
    expressSessionMiddleware(nodeReq, nodeRes, resolve as any);
  });

  const finalResponse = await action(nodeReq, nodeRes);

  // 1. Manually guarantee the session saves to MongoDB
  if (nodeReq.session) {
    await new Promise<void>((resolve, reject) => {
      nodeReq.session.save((err: any) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }

  // 2. Trigger express-session on-headers logic to generate the Set-Cookie
  nodeRes.writeHead(finalResponse.status);

  // 3. Propagate Set-Cookie headers
  const setCookies = headers["set-cookie"];
  if (setCookies && setCookies.length > 0) {
    setCookies.forEach((cookieStr) => {
      finalResponse.headers.append("Set-Cookie", cookieStr);
    });
  }

  return finalResponse;
}

/**
 * Helper for Server Components (App Router)
 * Reads the session directly from MongoDB matching the connect.sid cookie.
 */
export async function getServerSession() {
  const cookieStore = cookies();
  const sid = cookieStore.get("connect.sid")?.value;
  
  if (!sid) return null;

  // express-session prepends 's:' before the signed session ID
  const rawId = sid.slice(2).split(".")[0];

  await dbConnect();
  
  // Directly query the MongoDB sessions collection created by connect-mongo
  try {
    const mongoose = (global as any).mongoose.conn;
    if (!mongoose) return null;
    
    const db = mongoose.connection.db;
    const sessionDoc = await db.collection("sessions").findOne({ _id: rawId });
    
    if (sessionDoc && sessionDoc.session) {
      const parsedSession = JSON.parse(sessionDoc.session);
      return parsedSession;
    }
  } catch (error) {
    console.error("Error reading MongoDB session inside Server Component:", error);
  }
  
  return null;
}
