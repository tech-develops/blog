"use client";

import { useSettings } from "@/lib/settings-client";
import { Newspaper } from "lucide-react";

export function AboutView() {
  const settings = useSettings();
  return (
    <div className="view-fade">
      <section className="border-b border-border bg-gradient-to-b from-secondary/50 to-background">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-14 md:py-20 text-center">
          <Badge2>About Us</Badge2>
          <h1 className="mt-4 font-serif text-4xl md:text-5xl font-bold tracking-tight">
            Who we are
          </h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            A small team of writers, designers and engineers who believe good
            ideas deserve a quiet place to live.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12">
        <div className="prose-lumen">
          <p className="text-lg">
            {settings.aboutText ||
              "Lumen Blog is a place for thoughtful writing on technology, design and modern living. Our team shares insights, tutorials and stories from the field — built for curious readers who want depth without noise."}
          </p>

          <h2>What we publish</h2>
          <p>
            We focus on three kinds of writing: long-form essays that explore an
            idea in depth, practical tutorials you can apply the same day, and
            short field notes from our work. Every article is written by a real
            person on our team — no AI ghostwriting, no SEO filler.
          </p>

          <h2>Our editorial principles</h2>
          <ul>
            <li><strong>Respect the reader.</strong> Your time is the most valuable thing you can give a writer. We don&apos;t waste it.</li>
            <li><strong>Show your work.</strong> Claims link to sources. Tutorials include the actual commands and code we ran.</li>
            <li><strong>Write like you speak.</strong> Plain language, short sentences, no jargon we can&apos;t define.</li>
            <li><strong>Update in the open.</strong> When we get something wrong, we fix it and note the change.</li>
          </ul>

          <h2>How to reach us</h2>
          <p>
            We read every message. If you have a question, a correction, or a
            story idea, head to the <em>Contact</em> page and send it our way.
          </p>
        </div>
      </div>
    </div>
  );
}

function Badge2({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
      <Newspaper className="h-3 w-3" /> {children}
    </span>
  );
}
