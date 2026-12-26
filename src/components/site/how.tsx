"use client";

import { Ear, ScanSearch, Sparkles } from "lucide-react";
import { motion, MotionConfig, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Heading, Reveal } from "./reveal";

const STEPS = [
  { icon: Ear, title: "It hears the call", text: "Meeting audio is labelled Interviewer and your microphone You, so only their questions trigger an answer.", Visual: Hearing },
  { icon: ScanSearch, title: "It spots the question", text: "Small talk and half sentences are skipped. When the interviewer pauses, the question is picked out.", Visual: Spotting },
  { icon: Sparkles, title: "It answers as you", text: "The reply streams in, grounded in your resume and the job description, shaped to the kind of question.", Visual: Answering },
];

const FACTS = [
  ["0.6s", "of silence marks the end of a question on the desktop app"],
  ["1.2s", "to the answer in our demo recording"],
  ["20", "languages you can run a call in"],
  ["4", "modes: interview, coding, both, or any other call"],
];

function Line({ who, tone, children, delay }: { who: string; tone: string; children: React.ReactNode; delay: number }) {
  return (
    <motion.p initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay }} className="neu rounded-xl px-3 py-2.5 text-[13px]">
      <span className={`mr-1.5 font-bold ${tone}`}>{who}</span>
      {children}
    </motion.p>
  );
}

function Wave({ on, color }: { on: boolean; color: string }) {
  return (
    <div className="flex h-9 items-center justify-between" aria-hidden>
      {Array.from({ length: 36 }, (_, i) => (
        <motion.span
          key={i}
          className={`h-full w-[3px] rounded-full ${color}`}
          initial={{ scaleY: 0.15 }}
          animate={{ scaleY: on ? [0.15, 0.3 + ((i * 7) % 10) / 14, 0.15] : 0.15 }}
          transition={{ duration: 1.1, repeat: on ? Infinity : 0, delay: i * 0.035 }}
        />
      ))}
    </div>
  );
}

function Hearing({ active }: { active: boolean }) {
  return (
    <>
      <Line who="Interviewer" tone="text-violet-brand" delay={0.1}>Tell me about a time you improved performance.</Line>
      <Wave on={active} color="bg-violet-brand" />
      <Line who="You" tone="text-live" delay={0.5}>Sure, happy to.</Line>
      <Wave on={false} color="bg-live/60" />
    </>
  );
}

function Spotting({ active }: { active: boolean }) {
  return (
    <>
      {["Can you hear me okay?", "So, um, next I wanted to…"].map((t) => (
        <p key={t} className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-[13px] text-muted-foreground">
          <span className="line-through">{t}</span>
          <span className="rounded-full bg-muted px-2 py-0.5 text-[11px]">skipped</span>
        </p>
      ))}
      <div className="relative overflow-hidden rounded-xl border border-violet-brand bg-violet-brand/10 p-3">
        <p className="text-[11px] font-bold tracking-wider text-violet-brand uppercase">Question found</p>
        <p className="mt-1 text-sm font-bold">Tell me about a time you improved performance.</p>
        {active && (
          <motion.span
            className="absolute inset-y-0 w-16 bg-linear-to-r from-transparent via-white/15 to-transparent"
            initial={{ left: "-20%" }}
            animate={{ left: "110%" }}
            transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 0.6 }}
          />
        )}
      </div>
    </>
  );
}

function Answering({ active }: { active: boolean }) {
  return (
    <>
      {["Led the payments migration to an event-driven design", "Cut p99 latency from 900ms to 210ms", "Used Kafka for asynchronous processing"].map((t, i) => (
        <motion.p
          // Remounting when the card becomes active replays the "streaming" effect.
          key={`${t}-${active}`}
          initial={active ? { opacity: 0, x: -10 } : false}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 + i * 0.45 }}
          className="neu rounded-xl px-3 py-2.5 text-[13px]"
        >
          {t}
        </motion.p>
      ))}
      <div className="flex flex-wrap gap-1.5 text-[11px] font-bold text-muted-foreground">
        {["From your resume", "Behavioral", "Short story"].map((t) => (
          <span key={t} className="rounded-full border px-2 py-1">{t}</span>
        ))}
      </div>
    </>
  );
}

export function How() {
  const grid = useRef<HTMLDivElement>(null);
  const inView = useInView(grid, { amount: 0.2 });
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);

  // Walk through the steps on its own; hovering, tapping or focusing one holds it.
  useEffect(() => {
    if (!inView || held || reduce) return;
    const timer = setInterval(() => setActive((a) => (a + 1) % STEPS.length), 3200);
    return () => clearInterval(timer);
  }, [inView, held, reduce]);

  return (
    <MotionConfig reducedMotion="user">
      <section id="how" className="px-4 py-24">
        <Heading eyebrow="How it works" title="From their question to your answer" text="Three steps, running while you keep talking." />

        <div ref={grid} className="mx-auto mt-12 max-w-6xl">
          <div className="relative mb-6 hidden h-10 grid-cols-3 items-center lg:grid" aria-hidden>
            <div className="absolute inset-x-[16.66%] h-px bg-border" />
            <motion.div
              className="absolute left-[16.66%] h-px bg-linear-to-r from-violet-brand to-live"
              animate={{ width: `${active * 33.33}%` }}
              transition={{ duration: 0.6 }}
            />
            {STEPS.map((s, i) => (
              <span
                key={s.title}
                className={`relative mx-auto grid size-12 place-items-center rounded-full font-mono text-sm transition-all ${i <= active ? "neu-in text-violet-brand" : "neu text-muted-foreground"}`}
              >
                {i + 1}
              </span>
            ))}
          </div>

          <ol className="grid gap-7 lg:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, text, Visual }, i) => (
              <li key={title}>
                <Reveal delay={i * 0.1} className="h-full">
                  <div
                    tabIndex={0}
                    onPointerEnter={() => { setActive(i); setHeld(true); }}
                    onPointerLeave={() => setHeld(false)}
                    onFocus={() => { setActive(i); setHeld(true); }}
                    onBlur={() => setHeld(false)}
                    className={`neu flex h-full flex-col rounded-[2rem] p-3 transition-transform duration-500 ${active === i ? "-translate-y-2" : ""}`}
                  >
                    <div className="neu-in flex min-h-64 flex-col justify-center gap-2.5 rounded-3xl p-4">
                      <Visual active={inView && active === i} />
                    </div>
                    <div className="p-4">
                      <h3 className="flex items-center gap-2.5 text-xl font-bold">
                        <Icon className="size-5 text-violet-brand" />
                        {title}
                      </h3>
                      <p className="mt-2 text-sm text-muted-foreground">{text}</p>
                    </div>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>

          <Reveal className="mt-7 grid grid-cols-2 gap-5 lg:grid-cols-4">
            {FACTS.map(([n, t]) => (
              <div key={n} className="neu rounded-3xl p-4 text-center sm:p-5">
                <p className="neu-in mx-auto grid size-20 place-items-center rounded-full text-2xl font-bold sm:size-24 sm:text-3xl">
                  <span className="gradient-text">{n}</span>
                </p>
                <p className="mt-3 text-sm text-muted-foreground">{t}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>
    </MotionConfig>
  );
}
