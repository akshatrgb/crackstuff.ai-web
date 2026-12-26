/** Where the real app runs. Set NEXT_PUBLIC_APP_URL in production. */
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:54173";

export const NAV = [
  { href: "#demo", label: "Demo" },
  { href: "#how", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#faq", label: "FAQ" },
];

/** Every way into a session goes through the app, which asks the visitor to sign in first. */
export const SESSION_URL = `${APP_URL}/api/auth/login?next=/session/new&prompt=login`;
export const SIGN_IN_URL = SESSION_URL;

/** The login server sleeps when idle; set this so it can be woken before the visitor gets there. */
export const AUTH_WAKE_URL = process.env.NEXT_PUBLIC_AUTH_URL;
