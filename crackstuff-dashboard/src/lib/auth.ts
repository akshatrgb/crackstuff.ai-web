import "server-only";
import { createRemoteJWKSet, jwtVerify, SignJWT } from "jose";

/** Sign-in through Keycloak (OpenID Connect, authorization code with PKCE). Always on: this app holds user data. */

export const SESSION_COOKIE = "cs_session";
export const FLOW_COOKIE = "cs_flow";
export const USER_COOKIE = "cs_user"; // name only, readable by the page to show "Sign out"
export const ID_COOKIE = "cs_id";
export const SESSION_SECONDS = 60 * 60 * 12;

function required(name: "AUTH_ISSUER" | "AUTH_CLIENT_ID" | "AUTH_CLIENT_SECRET" | "AUTH_SECRET") {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

export const issuer = () => required("AUTH_ISSUER").replace(/\/$/, "");
export const clientId = () => required("AUTH_CLIENT_ID");
export const endpoint = (path: "auth" | "token" | "logout") => `${issuer()}/protocol/openid-connect/${path}`;

const key = () => new TextEncoder().encode(required("AUTH_SECRET"));

export const seal = (data: Record<string, string>, seconds: number) =>
  new SignJWT(data).setProtectedHeader({ alg: "HS256" }).setExpirationTime(Math.floor(Date.now() / 1000) + seconds).sign(key());

export async function unseal(token: string | undefined): Promise<Record<string, unknown> | null> {
  if (!token) return null;
  try {
    return (await jwtVerify(token, key(), { algorithms: ["HS256"] })).payload;
  } catch {
    return null;
  }
}

let jwks: ReturnType<typeof createRemoteJWKSet> | undefined;

/** Trades the one-time code for tokens and checks the ID token really came from our login server. */
export async function exchangeCode(code: string, verifier: string, redirectUri: string, nonce: string) {
  const response = await fetch(endpoint("token"), {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
      code_verifier: verifier,
      client_id: clientId(),
      client_secret: required("AUTH_CLIENT_SECRET"),
    }),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Token exchange failed (${response.status})`);
  const { id_token: idToken } = (await response.json()) as { id_token: string };
  jwks ??= createRemoteJWKSet(new URL(`${issuer()}/protocol/openid-connect/certs`));
  const { payload } = await jwtVerify(idToken, jwks, { issuer: issuer(), audience: clientId() });
  if (payload.nonce !== nonce) throw new Error("Sign-in response does not match the request");
  return { idToken, user: String(payload.preferred_username ?? payload.sub), sub: String(payload.sub) };
}

/** Only same-site paths may be used as a return address. */
export const safePath = (next: string | null | undefined) => (next && /^\/(?![\/\\])/.test(next) ? next : "/");
