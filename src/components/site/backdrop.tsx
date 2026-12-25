"use client";

import { useInView } from "motion/react";
import dynamic from "next/dynamic";
import { useRef } from "react";
import type { Variant } from "./wave-field";

const WaveField = dynamic(() => import("./wave-field"), { ssr: false });

/** A section with its own version of the hero's dot field behind it. Only mounted near the screen. */
export function Backdrop({ variant, children }: { variant: Variant; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const near = useInView(ref, { margin: "150px 0px" });
  return (
    <div ref={ref} className="relative isolate overflow-hidden">
      {/* The sphere is left unmasked so it stays a full circle. */}
      <div className={`pointer-events-none absolute inset-0 -z-10 ${variant === "globe" ? "" : "[mask-image:linear-gradient(transparent,black_18%,black_82%,transparent)]"}`}>
        {near && <WaveField variant={variant} opacity={variant === "globe" ? 0.9 : 0.6} />}
      </div>
      {children}
    </div>
  );
}
