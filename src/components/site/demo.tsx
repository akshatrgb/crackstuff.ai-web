"use client";

import { useRef, useState } from "react";
import chapters from "@/lib/chapters.json";
import { Heading, Reveal } from "./reveal";

export function Demo() {
  const video = useRef<HTMLVideoElement>(null);
  const [time, setTime] = useState(0);
  const active = chapters.findLast((c) => time >= c.start)?.id;

  const jump = (start: number) => {
    const v = video.current;
    if (!v) return;
    v.currentTime = start;
    v.play().catch(() => {});
  };

  return (
    <section id="demo" className="px-4 py-24">
      <Heading eyebrow="Demo" title="See it work, up close" text="35 seconds: set up a session, hear a question, read the answer." />
      <Reveal className="mx-auto mt-10 max-w-5xl">
        <div className="glass rounded-2xl p-1.5 sm:p-2.5">
          <video
            ref={video}
            className="aspect-[16/10] w-full rounded-xl bg-black"
            src="/demo.mp4"
            poster="/demo-poster.jpg"
            controls
            muted
            playsInline
            preload="metadata"
            onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {chapters.map((c, i) => (
            <button
              key={c.id}
              type="button"
              onClick={() => jump(c.start)}
              aria-pressed={active === c.id}
              className="glass rounded-xl px-4 py-3 text-left text-sm font-bold transition hover:bg-accent aria-pressed:border-violet-brand"
            >
              <span className="mr-2 font-mono text-xs text-muted-foreground">0{i + 1}</span>
              {c.label}
            </button>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
