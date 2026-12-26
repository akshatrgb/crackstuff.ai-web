import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, unseal } from "@/lib/auth";

export async function proxy(request: NextRequest) {
  if (await unseal(request.cookies.get(SESSION_COOKIE)?.value)) return NextResponse.next();
  return NextResponse.redirect(new URL("/api/auth/login", request.nextUrl.origin));
}

export const config = { matcher: ["/"] };
