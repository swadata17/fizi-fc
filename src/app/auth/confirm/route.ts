
import { createClient } from "@/lib/supabase/server";
import { NextResponse, type NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);

  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  const requestedNext = searchParams.get("next");

  const supabase = await createClient();

  let error = null;

  if (code) {
    const result = await supabase.auth.exchangeCodeForSession(code);
    error = result.error;
  } else if (tokenHash && type) {
    const allowedTypes = [
      "signup",
      "invite",
      "magiclink",
      "recovery",
      "email_change",
      "email",
      "phone_change",
    ];

    if (!allowedTypes.includes(type)) {
      error = new Error("Invalid verification type.");
    } else {
      const result = await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type: type as
          | "signup"
          | "invite"
          | "magiclink"
          | "recovery"
          | "email_change"
          | "email"
          | "phone_change",
      });

      error = result.error;
    }
  } else {
    error = new Error("Missing verification details.");
  }

  if (error) {
    return NextResponse.redirect(
      new URL("/members/login?error=invitation", origin)
    );
  }

  // Only allow safe internal redirects.
  const next =
    requestedNext &&
    requestedNext.startsWith("/") &&
    !requestedNext.startsWith("//")
      ? requestedNext
      : "/members/set-password";

  return NextResponse.redirect(new URL(next, origin));
}
