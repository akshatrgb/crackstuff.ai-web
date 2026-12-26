import { NextResponse, type NextRequest } from "next/server";
import { clientId, endpoint, ID_COOKIE, SESSION_COOKIE, USER_COOKIE } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const home = new URL("/", request.nextUrl.origin);
  const target = new URL(endpoint("logout"));
  target.searchParams.set("client_id", clientId());
  target.searchParams.set("post_logout_redirect_uri", home.toString());
  const idToken = request.cookies.get(ID_COOKIE)?.value;
  if (idToken) target.searchParams.set("id_token_hint", idToken);
  const response = NextResponse.redirect(target);
  response.cookies.delete(SESSION_COOKIE);
  response.cookies.delete(USER_COOKIE);
  response.cookies.delete({ name: ID_COOKIE, path: "/api/auth" });
  return response;
}
