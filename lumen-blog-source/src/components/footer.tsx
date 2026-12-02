"use client";

import { Facebook, Youtube, Twitter, Instagram, Mail, MapPin, Phone } from "lucide-react";
import { useSettings } from "@/lib/settings-client";
import { useApp, type View } from "@/store/app-store";

export function Footer() {
  const settings = useSettings();
  const { navigate } = useApp();

  const year = new Date().getFullYear();

  const socials: { url: string; icon: React.ReactNode; label: string }[] = [];
  if (settings.facebookUrl) socials.push({ url: settings.facebookUrl, icon: <Facebook className="h-5 w-5" />, label: "Facebook" });
  if (settings.youtubeUrl) socials.push({ url: settings.youtubeUrl, icon: <Youtube className="h-5 w-5" />, label: "YouTube" });
  if (settings.twitterUrl) socials.push({ url: settings.twitterUrl, icon: <Twitter className="h-5 w-5" />, label: "Twitter" });
  if (settings.instagramUrl) socials.push({ url: settings.instagramUrl, icon: <Instagram className="h-5 w-5" />, label: "Instagram" });

  const navItems: { label: string; view: View }[] = [
    { label: "Home", view: { name: "home" } },
    { label: "About Us", view: { name: "about" } },
    { label: "Contact", view: { name: "contact" } },
    { label: "Privacy Policy", view: { name: "privacy" } },
    { label: "Terms & Conditions", view: { name: "terms" } },
  ];

  return (
    <footer className="mt-auto border-t border-border bg-secondary/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
        <div className="grid gap-10 md:grid-cols-3">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground font-serif font-bold">
                L
              </span>
              <span className="font-serif text-lg font-bold">
                {settings.siteTitle || "Lumen Blog"}
              </span>
            </div>
            <p className="text-sm text-muted-foreground max-w-xs">
              {settings.siteTagline || "A modern blog with a clean reading experience."}
            </p>
            {socials.length > 0 && (
              <div className="flex items-center gap-2 pt-2">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    title={s.label}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-foreground/70 hover:text-primary hover:border-primary transition-colors"
                  >
                    {s.icon}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Quick links */}
          <div className="space-y-3">
            <h4 className="font-serif text-sm font-semibold uppercase tracking-wider text-foreground">
              Explore
            </h4>
            <ul className="space-y-2">
              {navItems.map((n) => (
                <li key={n.label}>
                  <button
                    onClick={() => navigate(n.view)}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {n.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-3">
            <h4 className="font-serif text-sm font-semibold uppercase tracking-wider text-foreground">
              Get in touch
            </h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {settings.contactEmail && (
                <li className="flex items-start gap-2">
                  <Mail className="h-4 w-4 mt-0.5 text-primary" />
                  <a href={`mailto:${settings.contactEmail}`} className="hover:text-primary">
                    {settings.contactEmail}
                  </a>
                </li>
              )}
              {settings.contactPhone && (
                <li className="flex items-start gap-2">
                  <Phone className="h-4 w-4 mt-0.5 text-primary" />
                  <span>{settings.contactPhone}</span>
                </li>
              )}
              {settings.contactAddress && (
                <li className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 mt-0.5 text-primary" />
                  <span>{settings.contactAddress}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <p>
            © {year} {settings.siteTitle || "Lumen Blog"}. All rights reserved.
          </p>
          <p className="flex items-center gap-3">
            <button onClick={() => navigate({ name: "privacy" })} className="hover:text-primary">Privacy</button>
            <span aria-hidden>•</span>
            <button onClick={() => navigate({ name: "terms" })} className="hover:text-primary">Terms</button>
          </p>
        </div>
      </div>
    </footer>
  );
}
