"use client";

import { useState } from "react";
import { dbFetch } from "@/lib/client-fetch";
import { useSettings } from "@/lib/settings-client";
import { Mail, Phone, MapPin, Send, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export function ContactView() {
  const settings = useSettings();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) {
      toast.error("Please fill in your name, email and message.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await dbFetch("/api/contact", {
        method: "POST",
        body: JSON.stringify({ name, email, subject, message }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "Failed to send");
      }
      setSent(true);
      setName(""); setEmail(""); setSubject(""); setMessage("");
      toast.success("Message sent! We'll get back to you shortly.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to send");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="view-fade">
      <section className="border-b border-border bg-gradient-to-b from-secondary/50 to-background">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-14 md:py-20 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            Contact
          </span>
          <h1 className="mt-4 font-serif text-4xl md:text-5xl font-bold tracking-tight">
            Let&apos;s talk
          </h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            Questions, feedback, partnership ideas — we read every message and
            reply within two business days.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 grid gap-10 md:grid-cols-5">
        {/* Contact details */}
        <aside className="md:col-span-2 space-y-4">
          {settings.contactEmail && (
            <ContactCard
              icon={<Mail className="h-5 w-5" />}
              label="Email"
              value={settings.contactEmail}
              href={`mailto:${settings.contactEmail}`}
            />
          )}
          {settings.contactPhone && (
            <ContactCard
              icon={<Phone className="h-5 w-5" />}
              label="Phone"
              value={settings.contactPhone}
              href={`tel:${settings.contactPhone.replace(/\s+/g, "")}`}
            />
          )}
          {settings.contactAddress && (
            <ContactCard
              icon={<MapPin className="h-5 w-5" />}
              label="Address"
              value={settings.contactAddress}
            />
          )}
        </aside>

        {/* Form */}
        <div className="md:col-span-3">
          {sent ? (
            <div className="rounded-2xl border border-border bg-card p-10 text-center">
              <CheckCircle2 className="h-12 w-12 mx-auto text-primary" />
              <h3 className="mt-4 font-serif text-2xl font-bold">Thank you!</h3>
              <p className="mt-2 text-muted-foreground">
                Your message has been received. We&apos;ll be in touch soon.
              </p>
              <Button className="mt-6" variant="outline" onClick={() => setSent(false)}>
                Send another message
              </Button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="rounded-2xl border border-border bg-card p-6 md:p-8 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Name *</Label>
                  <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={200} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <Input id="subject" value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={200} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="message">Message *</Label>
                <Textarea id="message" value={message} onChange={(e) => setMessage(e.target.value)} required rows={6} maxLength={5000} />
              </div>
              <Button type="submit" disabled={submitting} className="w-full sm:w-auto gap-2">
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                {submitting ? "Sending…" : "Send message"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

function ContactCard({
  icon, label, value, href,
}: { icon: React.ReactNode; label: string; value: string; href?: string }) {
  const inner = (
    <div className="rounded-xl border border-border bg-card p-5 hover:border-primary transition-colors">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          {icon}
        </span>
        <div>
          <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
          <p className="font-medium">{value}</p>
        </div>
      </div>
    </div>
  );
  return href ? <a href={href} className="block">{inner}</a> : inner;
}
