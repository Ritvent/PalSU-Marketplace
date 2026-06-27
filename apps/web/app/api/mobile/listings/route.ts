import { NextResponse } from "next/server";
import { authenticateMobile } from "../_auth";
import {
  createListing,
  updateListing,
  type CreateListingInput,
  type UpdateListingInput,
} from "@/lib/actions/listings";
import {
  createRequest,
  updateRequest,
  type CreateRequestInput,
  type UpdateRequestInput,
} from "@/lib/actions/requests";

/**
 * Mobile write endpoint for listings AND requests. The mobile client picks the
 * operation via `action`; we then call the SAME server action the web uses, so
 * moderation, rate limiting, and email side-effects all run server-side.
 *
 * Body: { action: "create" | "update" | "create-request" | "update-request",
 *         input: <matching action input> }
 */
export async function POST(req: Request) {
  const auth = await authenticateMobile();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: { action?: string; input?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  try {
    let result:
      | { id: string; slug: string }
      | { id: string }
      | { error: string };

    switch (body.action) {
      case "create":
        result = await createListing(body.input as CreateListingInput);
        break;
      case "update":
        result = await updateListing(body.input as UpdateListingInput);
        break;
      case "create-request":
        result = await createRequest(body.input as CreateRequestInput);
        break;
      case "update-request":
        result = await updateRequest(body.input as UpdateRequestInput);
        break;
      default:
        return NextResponse.json(
          { error: `Unknown action: ${body.action ?? "(none)"}` },
          { status: 400 }
        );
    }

    // Actions return { error } (moderation/ratelimit) instead of throwing.
    if (result && typeof result === "object" && "error" in result) {
      return NextResponse.json(result, { status: 400 });
    }
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json(
      { error: (e as Error).message },
      { status: 400 }
    );
  }
}
