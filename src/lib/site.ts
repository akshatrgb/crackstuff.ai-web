/** Where the real app runs. Set NEXT_PUBLIC_APP_URL in production. */
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:54173";

export const NAV = [
  { href: "#demo", label: "Demo" },
  { href: "#how", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#faq", label: "FAQ" },
];
