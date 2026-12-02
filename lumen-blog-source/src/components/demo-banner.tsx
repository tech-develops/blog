"use client";

import { Sparkles, X } from "lucide-react";
import { useState } from "react";

/**
 * Demo banner — animated, highlighted strip showing payment info.
 * Once approved by the client, simply remove <DemoBanner /> from
 * src/components/app-shell.tsx (and delete this file).
 */
export function DemoBanner() {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <div className="demo-banner text-white sticky top-0 z-[60] w-full">
      <div className="mx-auto max-w-7xl px-4 py-2 flex items-center gap-3">
        <Sparkles className="h-4 w-4 shrink-0 animate-pulse" aria-hidden />
        <p className="flex-1 text-center text-[13px] sm:text-sm font-semibold tracking-wide drop-shadow">
          This is a demo &nbsp;•&nbsp; Please make the payment to{" "}
          <span className="underline decoration-2 underline-offset-2">
            BOC A/C — 94204071 — WGPC Wijerathna
          </span>
        </p>
        <button
          aria-label="Dismiss demo banner"
          onClick={() => setDismissed(true)}
          className="shrink-0 rounded-md p-1 hover:bg-white/20 transition"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
