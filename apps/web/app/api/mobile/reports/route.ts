import { NextResponse } from "next/server";
import { authenticateMobile } from "../_auth";
import {
  reportListing,
  reportRequest,
  reportMessage,
} from "@/lib/actions/reports";
import type { ReportTargetType } from "@/lib/report-constants";

/**
 * Mobile reporting endpoint. Dispatches to the same report* server actions the
 * web uses, so rate limiting, the 2-report auto-delist threshold, admin emails,
 * and activity logging all run server-side.
 *
 * Body: { targetType: "listing" | "request" | "message",
 *         targetId: string, reason: string, details?: string | null }
 */
export async function POST(req: Request) {
  const auth = await authenticateMobile();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: {
    targetType?: ReportTargetType;
    targetId?: string;
    reason?: string;
    details?: string | null;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { targetType, targetId, reason } = body;
  if (!targetType || !targetId || !reason) {
    return NextResponse.json(
      { error: "targetType, targetId, and reason are required" },
      { status: 400 }
    );
  }

  const details = body.details ?? null;

  try {
    switch (targetType) {
      case "listing":
        await reportListing(targetId, reason, details);
        break;
      case "request":
        await reportRequest(targetId, reason, details);
        break;
      case "message":
        await reportMessage(targetId, reason, details);
        break;
      default:
        return NextResponse.json(
          { error: `Unknown targetType: ${targetType}` },
          { status: 400 }
        );
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
