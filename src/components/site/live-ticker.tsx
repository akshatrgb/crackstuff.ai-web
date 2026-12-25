"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

const STATES = [
  { who: "Interviewer", text: "Why this role?", color: "bg-violet-brand", tone: "text-violet-brand" },
  { who: "crackstuff", text: "Answer ready", color: "bg-live", tone: "text-live" },
];

/** The hero's eyebrow, acted out: a question comes in, the answer is ready. */
export function LiveTicker() {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const timer = setInterval(() => setStep((s) => (s + 1) % STATES.length), 2600);
    return () => clearInterval(timer);
  }, [reduce]);

  const state = STATES[step];

  return (
    <div className="flex flex-col items-center gap-3">
      <p className="flex items-center gap-3 text-[11px] font-bold tracking-[0.22em] text-muted-foreground uppercase">
        <span className="h-px w-8 bg-linear-to-r from-transparent to-violet-brand" />
        Real-time interview copilot
        <span className="h-px w-8 bg-linear-to-l from-transparent to-live" />
      </p>
      <div aria-hidden className="flex h-10 w-72 items-center gap-3 rounded-xl border border-white/10 bg-card/80 px-3.5 shadow-lg shadow-black/40 backdrop-blur-md">
        <span className="flex h-4 w-6 items-center justify-between">
          {[0, 1, 2, 3, 4].map((i) => (
            <motion.span
              key={i}
              className={`h-full w-[3px] rounded-full transition-colors ${state.color}`}
              initial={{ scaleY: 0.3 }}
              animate={{ scaleY: reduce ? 0.6 : [0.25, 1, 0.4, 0.8, 0.25] }}
              transition={{ duration: 1, repeat: reduce ? 0 : Infinity, delay: i * 0.12 }}
            />
          ))}
        </span>
        <span className="relative h-5 flex-1 overflow-hidden text-left text-sm">
          <AnimatePresence initial={false}>
            <motion.span
              key={step}
              className="absolute inset-0 truncate"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <span className={`mr-2 font-bold ${state.tone}`}>{state.who}</span>
              {state.text}
            </motion.span>
          </AnimatePresence>
        </span>
      </div>
    </div>
  );
}
