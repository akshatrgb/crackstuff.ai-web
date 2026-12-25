import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { buttonVariants } from "@/components/ui/button";
import { APP_URL } from "@/lib/site";
import { Reveal } from "./reveal";

const FAQ = [
  ["Can other people see the overlay when I share my screen?", "It might. The desktop app asks the operating system to exclude it from capture, but newer versions of Zoom, Teams and Chrome may still record it. Test with your meeting app before you rely on it."],
  ["Am I allowed to use this in an interview?", "That depends on the company, school or platform. Many do not allow outside help. Check the rules first, and use mock interviews to practise where live help is not permitted."],
  ["Are the answers always right?", "No. The model can be wrong, and can word things in a way your resume does not support. Read before you say it."],
  ["Where does my data go?", "Sessions and your resume are saved in your browser. To write answers, your resume, job description, transcript and any screenshot are sent to the AI model provider. Audio is sent too if you use cloud transcription."],
  ["What do I need?", "Desktop Chrome for the web app. The floating overlay runs on your computer, with on-device transcription on macOS 26 and later."],
];

export function Faq() {
  return (
    <section id="faq" className="px-4 py-24">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[2fr_3fr]">
        <Reveal className="text-center lg:text-left">
          <p className="text-xs font-bold tracking-[0.18em] text-violet-brand uppercase">FAQ</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl">Straight answers</h2>
          <p className="mt-4 text-muted-foreground">What it can and cannot do, before you rely on it.</p>
        </Reveal>
        <Reveal delay={0.1}>
        <Accordion>
          {FAQ.map(([q, a]) => (
            <AccordionItem key={q} value={q}>
              <AccordionTrigger className="py-5 text-base font-bold">{q}</AccordionTrigger>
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

export function Cta() {
  return (
    <section className="px-4 pb-10">
      <Reveal className="glass mx-auto max-w-6xl rounded-3xl bg-[radial-gradient(80%_120%_at_50%_0%,rgb(139_124_255/0.22),transparent)]! px-6 py-16 text-center">
        <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-5xl">Walk in prepared.</h2>
        <p className="mt-4 text-muted-foreground">Add your resume and run a mock interview first.</p>
        <a href={`${APP_URL}/session/new`} className={buttonVariants({ className: "mt-8 h-12 px-8 text-base" })}>
          Start a session
        </a>
      </Reveal>
    </section>
  );
}
