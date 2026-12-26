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
        {/* A monitor you could touch: metal bezel, camera, power light, stand and real keys. */}
        <div className="metal rounded-[1.75rem] p-2.5 pt-0 sm:p-4 sm:pt-0">
          <div className="flex h-7 items-center justify-center sm:h-9" aria-hidden>
            <span className="size-2 rounded-full bg-[radial-gradient(circle_at_35%_35%,#4a5a80,#05070d_70%)] ring-2 ring-black/60" />
          </div>
          <div className="relative overflow-hidden rounded-lg bg-black shadow-[inset_0_0_0_3px_#000]">
            <video
              ref={video}
              className="block aspect-[16/10] w-full bg-black"
              src="/demo.mp4"
              poster="/demo-poster.jpg"
              controls
              muted
              playsInline
              preload="metadata"
              onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
            />
            <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgb(255_255_255/0.07),transparent_38%)]" />
          </div>
          <div className="flex items-center justify-between pt-3 sm:pt-4" aria-hidden>
            <span className="text-[10px] font-bold tracking-[0.3em] text-white/40 uppercase">crackstuff</span>
            <span className="size-2 rounded-full bg-live shadow-[0_0_10px_2px_rgb(61_220_132/0.8)]" />
          </div>
        </div>
        <div className="metal mx-auto h-10 w-28 [clip-path:polygon(18%_0,82%_0,100%_100%,0_100%)] sm:h-14 sm:w-40" aria-hidden />
        <div className="metal mx-auto h-3 w-52 rounded-full sm:w-72" aria-hidden />

        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {chapters.map((c, i) => (
            <button
              key={c.id}
              type="button"
              onClick={() => jump(c.start)}
              aria-pressed={active === c.id}
              className="key rounded-xl px-4 py-3 text-left text-sm font-bold aria-pressed:text-live"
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
