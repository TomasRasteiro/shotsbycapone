import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const emailOtpTypes: EmailOtpType[] = [
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
];

function isEmailOtpType(value: string): value is EmailOtpType {
  return emailOtpTypes.some((type) => type === value);
}

function getSafeNextPath(value: string | null, origin: string) {
  if (!value) return "/admin/login";

  try {
    const destination = new URL(value, origin);
    if (
      destination.origin === origin &&
      destination.pathname.startsWith("/admin/")
    ) {
      return `${destination.pathname}${destination.search}${destination.hash}`;
    }
  } catch {
    return "/admin/login";
  }

  return "/admin/login";
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const nextPath = getSafeNextPath(searchParams.get("next"), origin);
  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    return NextResponse.redirect(new URL("/admin/login?error=1", origin));
  }

  const tokenHash = searchParams.get("token_hash");
  const typeValue = searchParams.get("type");
  const code = searchParams.get("code");
  let hasError = false;

  if (
    tokenHash &&
    typeValue &&
    isEmailOtpType(typeValue)
  ) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: typeValue,
    });
    hasError = Boolean(error);
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    hasError = Boolean(error);
  } else {
    hasError = true;
  }

  if (hasError) {
    return NextResponse.redirect(new URL("/admin/login?error=1", origin));
  }

  return NextResponse.redirect(new URL(nextPath, origin));
}
