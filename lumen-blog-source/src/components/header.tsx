"use client";

import Link from "next/link";
import { Menu, X, ShieldCheck, LogOut, PenSquare, LayoutDashboard, MessageSquare } from "lucide-react";
import { useState } from "react";
import { useApp, type View } from "@/store/app-store";
import { useSettings } from "@/lib/settings-client";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const NAV: { label: string; view: View }[] = [
  { label: "Home", view: { name: "home" } },
  { label: "About", view: { name: "about" } },
  { label: "Contact", view: { name: "contact" } },
  { label: "Privacy", view: { name: "privacy" } },
  { label: "Terms", view: { name: "terms" } },
];

export function Header() {
  const { view, navigate, isAuthed, setAuthed } = useApp();
  const settings = useSettings();
  const [open, setOpen] = useState(false);

  const isActive = (name: string) => view.name === name;

  const go = (v: View) => {
    navigate(v);
    setOpen(false);
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    setAuthed(false);
    navigate({ name: "home" });
  };

  return (
    <header className="sticky top-[40px] z-50 w-full border-b border-border/80 bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <button
            onClick={() => go({ name: "home" })}
            className="flex items-center gap-2 group shrink-0"
          >
            <span
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground font-serif font-bold text-lg shadow-sm transition-transform group-hover:scale-105"
              aria-hidden
            >
              L
            </span>
            <span className="flex flex-col items-start leading-tight">
              <span className="font-serif text-lg font-bold tracking-tight">
                {settings.siteTitle || "Lumen Blog"}
              </span>
              <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground hidden sm:block">
                {settings.siteTagline || "Stories & ideas"}
              </span>
            </span>
          </button>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV.map((item) => (
              <button
                key={item.label}
                onClick={() => go(item.view)}
                className={cn(
                  "px-3 py-2 text-sm font-medium rounded-md transition-colors",
                  isActive(item.view.name)
                    ? "text-primary"
                    : "text-foreground/80 hover:text-primary hover:bg-secondary/60"
                )}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2">
            {isAuthed ? (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => go({ name: "admin-messages" })}
                  className="gap-1.5"
                >
                  <MessageSquare className="h-4 w-4" /> Messages
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => go({ name: "admin-editor" })}
                  className="gap-1.5"
                >
                  <PenSquare className="h-4 w-4" /> New Post
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => go({ name: "admin-dashboard" })}
                  className="gap-1.5"
                >
                  <LayoutDashboard className="h-4 w-4" /> Dashboard
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={logout}
                  className="gap-1.5"
                >
                  <LogOut className="h-4 w-4" /> Logout
                </Button>
              </>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => go({ name: "admin-login" })}
                className="gap-1.5"
              >
                <ShieldCheck className="h-4 w-4" /> Admin
              </Button>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            className="md:hidden inline-flex items-center justify-center rounded-md p-2 hover:bg-secondary"
            onClick={() => setOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-border bg-background">
          <nav className="mx-auto max-w-7xl px-4 py-3 flex flex-col gap-1">
            {NAV.map((item) => (
              <button
                key={item.label}
                onClick={() => go(item.view)}
                className={cn(
                  "text-left px-3 py-2.5 text-sm font-medium rounded-md transition-colors",
                  isActive(item.view.name)
                    ? "bg-primary/10 text-primary"
                    : "hover:bg-secondary"
                )}
              >
                {item.label}
              </button>
            ))}
            <div className="h-px bg-border my-2" />
            {isAuthed ? (
              <>
                <button onClick={() => go({ name: "admin-dashboard" })} className="text-left px-3 py-2.5 text-sm hover:bg-secondary rounded-md flex items-center gap-2">
                  <LayoutDashboard className="h-4 w-4" /> Dashboard
                </button>
                <button onClick={() => go({ name: "admin-editor" })} className="text-left px-3 py-2.5 text-sm hover:bg-secondary rounded-md flex items-center gap-2">
                  <PenSquare className="h-4 w-4" /> New Post
                </button>
                <button onClick={() => go({ name: "admin-messages" })} className="text-left px-3 py-2.5 text-sm hover:bg-secondary rounded-md flex items-center gap-2">
                  <MessageSquare className="h-4 w-4" /> Messages
                </button>
                <button onClick={logout} className="text-left px-3 py-2.5 text-sm hover:bg-secondary rounded-md flex items-center gap-2 text-destructive">
                  <LogOut className="h-4 w-4" /> Logout
                </button>
              </>
            ) : (
              <button
                onClick={() => go({ name: "admin-login" })}
                className="text-left px-3 py-2.5 text-sm font-medium rounded-md bg-primary text-primary-foreground flex items-center gap-2"
              >
                <ShieldCheck className="h-4 w-4" /> Admin Login
              </button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

// Re-export for compatibility
export { Link };
