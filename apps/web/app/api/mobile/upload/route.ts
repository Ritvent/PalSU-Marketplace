import { NextResponse } from "next/server";
import { authenticateMobile } from "../_auth";
import { uploadMessageImage } from "@/lib/actions/messages";

/**
 * Mobile image-upload endpoint for chat images. Routes a base64 image through
 * the SAME uploadMessageImage server action the web uses, so the OpenAI image
 * moderation + Sharp→WebP processing pipeline runs server-side before the file
 * lands in Supabase Storage. Mobile must NOT upload raw images directly.
 *
 * Body: { conversationId: string, base64Data: string }
 * Returns: { url } on success, { error } otherwise.
 */
export async function POST(req: Request) {
  const auth = await authenticateMobile();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: { conversationId?: string; base64Data?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.conversationId || !body.base64Data) {
    return NextResponse.json(
      { error: "conversationId and base64Data are required" },
      { status: 400 }
    );
  }

  try {
    const result = await uploadMessageImage(
      body.conversationId,
      body.base64Data
    );
    if (result && typeof result === "object" && "error" in result) {
      return NextResponse.json(result, { status: 400 });
    }
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
