import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Self-hosted: next/font/google has no fallback metrics for these two and warns on every compile.
const sans = localFont({ src: "./fonts/atkinson-hyperlegible-next-latin-wght-normal.woff2", variable: "--font-brand", weight: "200 800" });
const mono = localFont({ src: "./fonts/atkinson-hyperlegible-mono-latin-wght-normal.woff2", variable: "--font-brand-mono", weight: "200 800" });

const title = "crackstuff.ai | Real-time interview copilot";
const description = "Live transcription and resume-aware answers during interviews and calls, in the browser or a floating desktop overlay.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title,
  description,
  openGraph: { title, description, images: ["/demo-poster.jpg"] },
};

export const viewport: Viewport = { themeColor: "#09090c", colorScheme: "dark" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} dark antialiased`}>
      <body>{children}</body>
    </html>
  );
}
