import { Backdrop } from "@/components/site/backdrop";
import { Demo } from "@/components/site/demo";
import { Cta, Faq } from "@/components/site/faq";
import { Features } from "@/components/site/features";
import { Hero } from "@/components/site/hero";
import { How } from "@/components/site/how";
import { Marquee } from "@/components/site/marquee";
import { Logo, Nav } from "@/components/site/nav";

export default function Home() {
  return (
    <>
      <Nav />
      <main className="overflow-x-clip">
        <Hero />
        <Marquee />
        <Backdrop variant="ripple">
          <Demo />
        </Backdrop>
        <Backdrop variant="ribbons">
          <How />
        </Backdrop>
        <Backdrop variant="terrain">
          <Features />
        </Backdrop>
        <Backdrop variant="globe">
          <Faq />
        </Backdrop>
        <Backdrop variant="vortex">
          <Cta />
        </Backdrop>
      </main>
      <footer className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 border-t px-4 py-8 text-sm text-muted-foreground sm:flex-row">
        <Logo />
        <p>Use it where AI assistance is allowed.</p>
      </footer>
    </>
  );
}
