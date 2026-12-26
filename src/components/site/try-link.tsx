"use client";

import { AUTH_WAKE_URL } from "@/lib/site";

let woken = false;
function wake() {
  if (woken || !AUTH_WAKE_URL) return;
  woken = true;
  fetch(AUTH_WAKE_URL, { mode: "no-cors" }).catch(() => {});
}

/** A link into the app that starts waking the login server as soon as the visitor reaches for it. */
export function TryLink(props: React.ComponentProps<"a">) {
  return <a target="_blank" rel="noopener" {...props} onPointerEnter={wake} onFocus={wake} onTouchStart={wake} />;
}
