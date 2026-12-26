"use client";

import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { ArrowRight, Check, Play } from "lucide-react";
import { useRef } from "react";
import { SESSION_URL } from "@/lib/site";
import { LiveTicker } from "./live-ticker";
import { TryLink } from "./try-link";

const WaveField = dynamic(() => import("./wave-field"), { ssr: false });

/** A card that sits in front of the screenshot and drifts with the pointer; `depth` says how far in front. */
function Floating({ x, y, depth, className, children }: { x: MotionValue<number>; y: MotionValue<number>; depth: number; className: string; children: React.ReactNode }) {
  const moveX = useTransform(x, (v) => v * depth);
  const moveY = useTransform(y, (v) => v * depth);
  return (
    <motion.div style={{ x: moveX, y: moveY, z: depth }} className={`absolute hidden lg:block ${className}`} aria-hidden>
      <div className="float liquid rounded-2xl px-4 py-3 text-sm">{children}</div>
    </motion.div>
  );
}

export function Hero() {
  const shot = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: shot, offset: ["start end", "center center"] });
  const tilt = useTransform(scrollYProgress, [0, 1], [22, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1]);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const x = useSpring(pointerX, { stiffness: 60, damping: 18 });
  const y = useSpring(pointerY, { stiffness: 60, damping: 18 });
  const rotateY = useTransform(x, [-0.5, 0.5], [-5, 5]);

  return (
    <section
      id="top"
      className="relative overflow-hidden px-4 pt-28 sm:pt-36"
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        pointerX.set(e.clientX / window.innerWidth - 0.5);
        pointerY.set(e.clientY / window.innerHeight - 0.5);
      }}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[640px] [mask-image:linear-gradient(black_55%,transparent)]">
        <WaveField />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_52%_48%_at_50%_52%,rgb(9_9_12/0.96)_35%,transparent)]" />
      </div>

      <div className="relative mx-auto max-w-3xl text-center">
        <LiveTicker />
        <h1 className="mt-6 text-[2.6rem] leading-[1.05] font-bold tracking-tight text-balance sm:text-7xl">
          Know what to say <span className="gradient-text">before they finish asking.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-lg text-pretty text-muted-foreground">
          Live answers drawn from your own resume and the job description, during your call.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
          <TryLink href={SESSION_URL} className="clay">
            Try a session <ArrowRight className="size-5" />
          </TryLink>
          <a href="#demo" className="clay clay-dark">
            <Play className="size-4" /> Watch the demo
          </a>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">Sign in or create a free account to start.</p>
      </div>

      <div ref={shot} className="relative mx-auto mt-16 max-w-4xl [perspective:1400px]">
        <motion.div style={reduce ? undefined : { rotateX: tilt, rotateY, scale }} className="relative [transform-style:preserve-3d]">
          <div className="liquid rounded-[1.75rem] p-2 sm:p-3">
            <Image
              src="/shots/answer.webp"
              alt="The crackstuff.ai overlay showing a question and an answer built from the resume"
              width={1920}
              height={1200}
              preload
              sizes="(max-width: 900px) 100vw, 896px"
              className="rounded-2xl"
            />
          </div>
          <Floating x={x} y={y} depth={70} className="top-[12%] -left-20">
            <p className="text-xs font-bold text-violet-brand">Interviewer</p>
            <p>Why this role?</p>
          </Floating>
          <Floating x={x} y={y} depth={120} className="top-[46%] -right-24">
            <p className="flex items-center gap-2 font-bold text-live">
              <Check className="size-4" /> Answer ready
            </p>
          </Floating>
          <Floating x={x} y={y} depth={90} className="bottom-[8%] -left-16">
            <p className="text-xs font-bold text-muted-foreground">Grounded in</p>
            <p>Your resume and the job</p>
          </Floating>
        </motion.div>
        <p className="mt-4 text-center text-xs text-muted-foreground">Real app output. The candidate and interviewer question are made up.</p>
      </div>
    </section>
  );
}
