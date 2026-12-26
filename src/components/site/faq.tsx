import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ArrowRight } from "lucide-react";
import { SESSION_URL } from "@/lib/site";
import { Reveal } from "./reveal";
import { TryLink } from "./try-link";

const FAQ = [
  ["Can other people see the overlay when I share my screen?", "It might. The desktop app asks the operating system to exclude it from capture, but newer versions of Zoom, Teams and Chrome may still record it. Test with your meeting app before you rely on it."],
  ["Am I allowed to use this in an interview?", "That depends on the company, school or platform. Many do not allow outside help. Check the rules first, and use mock interviews to practise where live help is not permitted."],
  ["Are the answers always right?", "No. The model can be wrong, and can word things in a way your resume does not support. Read before you say it."],
  ["Where does my data go?", "Sessions and your resume are saved in your browser. To write answers, your resume, job description, transcript and any screenshot are sent to the AI model provider. Audio is sent too if you use cloud transcription."],
  ["What do I need?", "Desktop Chrome for the web app. The floating overlay runs on your computer, with on-device transcription on macOS 26 and later."],
];

export function Faq() {
  return (
    <section id="faq" className="px-4 py-32">
      <div className="mx-auto max-w-2xl">
        <Reveal>
          <h2 className="text-4xl font-light tracking-tight sm:text-6xl">Straight answers.</h2>
        </Reveal>
        <Reveal delay={0.1} className="mt-12">
          <Accordion>
            {FAQ.map(([q, a]) => (
              <AccordionItem key={q} value={q}>
                <AccordionTrigger className="py-6 text-base font-normal">{q}</AccordionTrigger>
                <AccordionContent className="text-base text-muted-foreground">
                  <p>{a}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </div>
    </section>
  );
}

const FINALE = [
  "radial-gradient(60% 80% at 10% 0%, #7b5cff, transparent 70%)",
  "radial-gradient(55% 80% at 100% 20%, #e0468c, transparent 70%)",
  "radial-gradient(70% 90% at 60% 115%, #12965a, transparent 70%)",
  "radial-gradient(40% 60% at 15% 100%, #d9782a, transparent 70%)",
  "#17122e",
].join(", ");

/** Maximalist finale: every colour, big type, stickers. */
export function Cta() {
  return (
    <section className="px-4 pb-10">
      <Reveal className="relative mx-auto max-w-6xl">
        <div className="relative overflow-hidden rounded-[2.5rem] border border-white/20 px-5 py-20 text-center sm:py-28" style={{ background: FINALE }}>
        <p className="pointer-events-none absolute inset-x-0 top-3 text-[18vw] leading-none font-extrabold whitespace-nowrap text-white/12 uppercase lg:text-[11rem]" aria-hidden>
          Say it well
        </p>
        <div className="spin-slow absolute top-4 right-4 hidden size-32 sm:block" aria-hidden>
          <svg viewBox="0 0 100 100" className="size-full fill-white text-[9.5px] font-extrabold tracking-[0.18em] uppercase">
            <path id="ring" d="M50 50m-34 0a34 34 0 1 1 68 0a34 34 0 1 1-68 0" fill="none" />
            <text>
              <textPath href="#ring">Practise first · Walk in ready ·</textPath>
            </text>
          </svg>
        </div>
        <span className="brutal float absolute bottom-6 left-5 hidden -rotate-6 bg-[#ffd84d] px-3 py-1 text-sm font-extrabold text-black uppercase md:block" aria-hidden>
          Mock rounds
        </span>
        <span className="brutal float absolute right-8 bottom-10 hidden rotate-6 bg-white px-3 py-1 text-sm font-extrabold text-black uppercase [animation-delay:-3s] md:block" aria-hidden>
          Your resume
        </span>
        <h2 className="relative text-5xl leading-[0.95] font-extrabold tracking-tight text-balance uppercase drop-shadow-[0_6px_0_rgb(0_0_0/0.35)] sm:text-8xl">Walk in prepared.</h2>
        <p className="relative mx-auto mt-5 max-w-md text-lg">Add your resume and run a mock interview first.</p>
        <TryLink href={SESSION_URL} className="clay clay-green relative mt-9 min-h-16! px-10! text-lg">
          Try a session <ArrowRight className="size-5" />
        </TryLink>
        </div>
      </Reveal>
    </section>
  );
}
