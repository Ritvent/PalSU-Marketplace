import { createClient } from "@/lib/supabase-server";
import type { User } from "@supabase/supabase-js";

const PSU_EMAIL_DOMAIN = "psu.palawan.edu.ph";

export type MobileAuthResult =
  | { user: User; error?: undefined; status?: undefined }
  | { user?: undefined; error: string; status: 401 | 403 };

/**
 * Authenticate a mobile request from its `Authorization: Bearer <token>`
 * header (forwarded into the Supabase client by lib/supabase-server.ts) and
 * enforce the PSU email domain SERVER-SIDE.
 *
 * The Google `hd` hint on the client is only advisory — this is the real gate
 * that stops a non-@psu.palawan.edu.ph account from using the API.
 */
export async function authenticateMobile(): Promise<MobileAuthResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Not authenticated", status: 401 };

  const email = user.email?.toLowerCase() ?? "";
  if (!email.endsWith(`@${PSU_EMAIL_DOMAIN}`)) {
    return {
      error: `Only @${PSU_EMAIL_DOMAIN} accounts can use BearCart.`,
      status: 403,
    };
  }

  return { user };
}
