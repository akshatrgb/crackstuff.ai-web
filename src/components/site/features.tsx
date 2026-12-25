import { Camera, FileText, Keyboard, Languages, Layers, Mic, MonitorUp, PictureInPicture2 } from "lucide-react";
import Image from "next/image";
import { Card } from "@/components/ui/card";
import { Heading, Reveal } from "./reveal";

function OverlayArt() {
  return (
    <div className="space-y-1.5 text-[11px]" aria-hidden>
      <div className="glass flex items-center gap-1.5 rounded-lg p-1.5">
        <span className="rounded bg-muted px-2 py-1">Answer</span>
        <span className="rounded bg-muted px-2 py-1">Screenshot</span>
        <span className="ml-auto rounded bg-destructive px-2 py-1 font-bold">End</span>
      </div>
      <div className="glass flex justify-end rounded-lg p-1.5">
        <span className="rounded bg-muted px-2 py-1">How did you cut latency?</span>
      </div>
      <div className="glass space-y-1.5 rounded-lg p-2.5">
        {["w-11/12", "w-4/5", "w-2/3"].map((w) => (
          <span key={w} className={`block h-1.5 rounded-full bg-foreground/20 ${w}`} />
        ))}
      </div>
    </div>
  );
}

function ExportArt() {
  return (
    <pre className="glass overflow-hidden rounded-lg p-3 font-mono text-[11px] leading-5 text-muted-foreground" aria-hidden>
      <span className="text-foreground"># Acme Cloud</span>
      {"\n"}
      <span className="text-violet-brand">**Interviewer:**</span> Tell me about…
      {"\n"}
      <span className="text-live">**Me:**</span> Sure, happy to.
    </pre>
  );
}

const FEATURES: { icon: typeof Layers; title: string; text: string; span?: string; art?: React.ReactNode }[] = [
  { icon: Layers, title: "Floating desktop overlay", text: "Three see-through panels that stay on top of your meeting without taking keyboard focus. Built for macOS.", span: "lg:col-span-2", art: <OverlayArt /> },
  { icon: FileText, title: "Your resume, your answers", text: "Upload PDF or text, add the job description, and swap either one mid-call." },
  { icon: Camera, title: "Solve what's on screen", text: "Screenshot a coding problem to get the approach, code and complexity." },
  { icon: Languages, title: "20 languages", text: "Including Hindi, Tamil, Telugu, Spanish, Japanese and Arabic." },
  { icon: PictureInPicture2, title: "Pop-out answers", text: "In desktop Chrome, keep answers in an always-on-top window above Zoom or Meet." },
  { icon: Mic, title: "Mock interviews", text: "An AI interviewer asks out loud, then scores your spoken or typed answers." },
  { icon: MonitorUp, title: "Export the call", text: "Sessions stay in your browser. Download any transcript as Markdown.", span: "sm:col-span-2", art: <ExportArt /> },
];

const KEYS = [
  ["⌘⇧L", "Start or stop listening"],
  ["⌘↵", "Answer now"],
  ["⌘⇧↵", "Screenshot and solve"],
  ["⌘⇧Space", "Hide or show"],
];

export function Features() {
  return (
    <section id="features" className="px-4 py-24">
      <Heading eyebrow="Features" title="Everything for the call, nothing in the way" />
      <div className="mx-auto mt-12 grid max-w-6xl gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f, i) => (
          <Reveal key={f.title} delay={(i % 3) * 0.08} className={f.span}>
            <Card className="h-full p-6 transition hover:-translate-y-1">
              <div className={f.art ? `grid h-full items-center gap-6 ${f.span === "sm:col-span-2" ? "sm:grid-cols-2" : "lg:grid-cols-2"}` : "h-full"}>
                <div className="space-y-3">
                  <f.icon className="size-6 text-violet-brand" />
                  <h3 className="text-lg font-bold">{f.title}</h3>
                  <p className="text-sm text-muted-foreground">{f.text}</p>
                </div>
                {f.art}
              </div>
            </Card>
          </Reveal>
        ))}
      </div>

      <div className="mx-auto mt-20 grid max-w-6xl items-center gap-8 lg:grid-cols-2">
        <Reveal>
          <Keyboard className="size-6 text-live" />
          <h3 className="mt-3 text-2xl font-bold sm:text-3xl">Run it without touching the mouse</h3>
          <dl className="mt-6 divide-y">
            {KEYS.map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-4 py-3">
                <dt className="text-muted-foreground">{v}</dt>
                <dd>
                  <kbd className="glass rounded-md px-2.5 py-1 font-mono text-sm">{k}</kbd>
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
        <Reveal delay={0.1} className="glass rounded-2xl p-2">
          <Image src="/shots/code.webp" alt="The overlay answering a coding question with approach and Python code" width={1920} height={1200} sizes="(max-width: 1024px) 100vw, 560px" className="rounded-xl" />
        </Reveal>
      </div>
    </section>
  );
}
