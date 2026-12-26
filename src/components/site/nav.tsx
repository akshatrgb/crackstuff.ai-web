"use client";

import { AudioLines, Menu } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { NAV, SESSION_URL, SIGN_IN_URL } from "@/lib/site";
import { TryLink } from "./try-link";

export function Logo() {
  return (
    <a href="#top" className="flex items-center gap-2.5 font-bold">
      <span className="grid size-8 place-items-center rounded-xl bg-primary text-primary-foreground">
        <AudioLines className="size-4" />
      </span>
      crackstuff.ai
    </a>
  );
}

export function Nav() {
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3">
      <nav className="liquid mx-auto flex h-15 max-w-6xl items-center justify-between rounded-full px-3 pl-4">
        <Logo />
        <div className="hidden md:flex" onPointerLeave={() => setHover(null)}>
          {NAV.map((n) => (
            <a key={n.href} href={n.href} onPointerEnter={() => setHover(n.href)} className="relative rounded-full px-4 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
              {/* The droplet slides from link to link. */}
              {hover === n.href && <motion.span layoutId="droplet" className="liquid absolute! inset-0 rounded-full" transition={{ type: "spring", stiffness: 420, damping: 32 }} />}
              <span className="relative">{n.label}</span>
            </a>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          <TryLink href={SIGN_IN_URL} className="hidden rounded-full px-4 py-2 text-sm font-bold hover:bg-white/10 sm:inline-block">
            Sign in
          </TryLink>
          <TryLink href={SESSION_URL} className="clay min-h-9! px-4! text-sm">
            Try it
          </TryLink>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger className="grid size-10 place-items-center rounded-full hover:bg-white/10 md:hidden" aria-label="Menu">
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="p-6">
              <SheetTitle>Menu</SheetTitle>
              {NAV.map((n) => (
                <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="border-b py-3 text-lg">
                  {n.label}
                </a>
              ))}
              <TryLink href={SIGN_IN_URL} className="py-3 text-lg font-bold">
                Sign in
              </TryLink>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}
