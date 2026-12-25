"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { ArrowRight, Play } from "lucide-react";
import { useRef } from "react";
import { buttonVariants } from "@/components/ui/button";
import { APP_URL } from "@/lib/site";
import { LiveTicker } from "./live-ticker";

const WaveField = dynamic(() => import("./wave-field"), { ssr: false });

export function Hero() {
  const shot = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: shot, offset: ["start end", "center center"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [18, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.92, 1]);

  return (
    <section id="top" className="relative overflow-hidden px-4 pt-28 sm:pt-36">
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
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <a href={`${APP_URL}/session/new`} className={buttonVariants({ className: "h-12 px-7 text-base" })}>
            Start a session <ArrowRight />
          </a>
          <a href="#demo" className={buttonVariants({ variant: "outline", className: "h-12 px-7 text-base" })}>
            <Play /> Watch the demo
          </a>
        </div>
      </div>

      <div ref={shot} className="relative mx-auto mt-16 max-w-4xl [perspective:1400px]">
        <motion.div style={reduce ? undefined : { rotateX, scale }} className="glass rounded-2xl p-1.5 shadow-2xl shadow-violet-brand/20 sm:p-2.5">
          <Image
            src="/shots/answer.webp"
            alt="The crackstuff.ai overlay showing a question and an answer built from the resume"
            width={1920}
            height={1200}
            preload
            sizes="(max-width: 900px) 100vw, 896px"
            className="rounded-xl"
          />
        </motion.div>
        <p className="mt-3 text-center text-xs text-muted-foreground">Real app output. The candidate and interviewer question are made up.</p>
      </div>
    </section>
  );
}
