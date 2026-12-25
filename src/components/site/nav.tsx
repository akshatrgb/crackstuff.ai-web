"use client";

import { AudioLines, Menu } from "lucide-react";
import { useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { APP_URL, NAV } from "@/lib/site";

export function Logo() {
  return (
    <a href="#top" className="flex items-center gap-2.5 font-bold">
      <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
        <AudioLines className="size-4" />
      </span>
      crackstuff.ai
    </a>
  );
}

export function Nav() {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3">
      <nav className="glass mx-auto flex h-14 max-w-6xl items-center justify-between rounded-2xl bg-background/70! px-3 backdrop-blur-xl">
        <Logo />
        <div className="hidden gap-1 md:flex">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="rounded-lg px-3 py-2 text-sm text-muted-foreground transition hover:text-foreground">
              {n.label}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <a href={APP_URL} className={buttonVariants({ className: "h-9 px-4" })}>
            Open app
          </a>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger className={buttonVariants({ variant: "ghost", size: "icon-lg", className: "md:hidden" })} aria-label="Menu">
              <Menu />
            </SheetTrigger>
            <SheetContent side="right" className="p-6">
              <SheetTitle>Menu</SheetTitle>
              {NAV.map((n) => (
                <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="border-b py-3 text-lg">
                  {n.label}
                </a>
              ))}
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}
