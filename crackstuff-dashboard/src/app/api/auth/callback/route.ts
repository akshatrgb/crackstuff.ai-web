import { NextResponse, type NextRequest } from "next/server";
import { exchangeCode, FLOW_COOKIE, ID_COOKIE, safePath, seal, SESSION_COOKIE, SESSION_SECONDS, unseal, USER_COOKIE } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const { searchParams, origin, protocol } = request.nextUrl;
  const flow = await unseal(request.cookies.get(FLOW_COOKIE)?.value);
  const code = searchParams.get("code");
  // An old tab, a second attempt or a blocked cookie: start the sign-in again.
  if (!flow || !code || searchParams.get("state") !== flow.state) return NextResponse.redirect(new URL("/api/auth/login", origin));

  let tokens;
  try {
    tokens = await exchangeCode(code, String(flow.verifier), `${origin}/api/auth/callback`, String(flow.nonce));
  } catch (error) {
    console.error("Sign-in failed", error);
    return new NextResponse("Sign-in failed. Go back and try again.", { status: 502 });
  }

  const response = NextResponse.redirect(new URL(safePath(String(flow.next)), origin));
  const options = { sameSite: "lax" as const, secure: protocol === "https:", maxAge: SESSION_SECONDS };
  response.cookies.set(SESSION_COOKIE, await seal({ sub: tokens.sub, user: tokens.user }, SESSION_SECONDS), { ...options, httpOnly: true, path: "/" });
  response.cookies.set(USER_COOKIE, tokens.user, { ...options, path: "/" });
  response.cookies.set(ID_COOKIE, tokens.idToken, { ...options, httpOnly: true, path: "/api/auth" });
  response.cookies.delete({ name: FLOW_COOKIE, path: "/api/auth" });
  return response;
}
