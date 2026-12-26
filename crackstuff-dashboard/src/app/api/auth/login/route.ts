import { createHash, randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { clientId, endpoint, FLOW_COOKIE, safePath, seal } from "@/lib/auth";

const random = () => randomBytes(32).toString("base64url");

export async function GET(request: NextRequest) {
  // The login server only accepts the main address, so move there from deployment and alias links first.
  const main = process.env.VERCEL_ENV === "production" ? process.env.VERCEL_PROJECT_PRODUCTION_URL : undefined;
  if (main && request.nextUrl.host !== main) return NextResponse.redirect(`https://${main}${request.nextUrl.pathname}${request.nextUrl.search}`);

  const next = safePath(request.nextUrl.searchParams.get("next"));
  const state = random();
  const nonce = random();
  const verifier = random();
  const url = new URL(endpoint("auth"));
  url.search = new URLSearchParams({
    client_id: clientId(),
    redirect_uri: `${request.nextUrl.origin}/api/auth/callback`,
    response_type: "code",
    scope: "openid",
    state,
    nonce,
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
  }).toString();

  const response = NextResponse.redirect(url);
  response.cookies.set(FLOW_COOKIE, await seal({ state, nonce, verifier, next }, 900), {
    httpOnly: true,
    sameSite: "lax",
    secure: request.nextUrl.protocol === "https:",
    path: "/api/auth",
    maxAge: 900,
  });
  return response;
}
