import { createServerClient } from '@supabase/ssr'
import { cookies, headers } from 'next/headers'
import { cache } from 'react'
import type { User } from '@supabase/supabase-js'


// Request-scoped current user.
export const getCurrentUser = cache(async (): Promise<User | null> => {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    return user
})

export async function createClient() {
    const cookieStore = await cookies()

    // Mobile clients authenticate with a Supabase access token in the
    // `Authorization: Bearer <token>` header instead of cookies. When present,
    // forward it so auth.getUser() and RLS run as the mobile user — this lets
    // the /api/mobile/* route handlers reuse the same server actions the web
    // uses. Web requests have no such header and fall back to cookie-based
    // sessions (behavior unchanged).
    let authHeader: string | null = null
    try {
        authHeader = (await headers()).get('authorization')
    } catch {
        // headers() is unavailable outside a request scope — ignore.
    }

    return createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            global: authHeader ? { headers: { Authorization: authHeader } } : {},
            cookies: {
                getAll() {
                    return cookieStore.getAll()
                },
                setAll(cookiesToSet) {
                    try {
                        cookiesToSet.forEach(({ name, value, options }) =>
                            cookieStore.set(name, value, options)
                        )
                    } catch {}
                },
            },
        }
    )
}