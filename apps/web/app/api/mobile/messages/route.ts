import { NextResponse } from "next/server";
import { authenticateMobile } from "../_auth";
import { sendMessage } from "@/lib/actions/messages";

/**
 * Mobile send-message endpoint. Calls the same sendMessage server action the
 * web uses, so rate limiting + the email "you have an unread message" nudge run
 * server-side. Receiving messages in real time is done client-side via Supabase
 * Realtime (not through this route).
 *
 * Body: { conversationId: string, content: string, imageUrl?: string | null }
 */
export async function POST(req: Request) {
  const auth = await authenticateMobile();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: {
    conversationId?: string;
    content?: string;
    imageUrl?: string | null;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.conversationId || typeof body.content !== "string") {
    return NextResponse.json(
      { error: "conversationId and content are required" },
      { status: 400 }
    );
  }

  try {
    const result = await sendMessage(
      body.conversationId,
      body.content,
      body.imageUrl ?? null
    );
    if (result && typeof result === "object" && "error" in result) {
      return NextResponse.json(result, { status: 400 });
    }
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
