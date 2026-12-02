"use client";

import { useEffect, useState } from "react";
import { dbFetch } from "@/lib/client-fetch";
import { useApp } from "@/store/app-store";
import { formatDate } from "@/lib/blog-utils";
import {
  ArrowLeft, Mail, Trash2, MailOpen, Loader2, MessageSquare, Inbox,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";

interface Message {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  read: boolean;
  createdAt: string;
}

export function AdminMessagesView() {
  const { navigate } = useApp();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Message | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Message | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await dbFetch("/api/messages");
      const data = await res.json();
      setMessages(data.messages || []);
    } catch {
      toast.error("Failed to load messages");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const markRead = async (m: Message, read: boolean) => {
    setSelected({ ...m, read });
    setMessages((prev) => prev.map((x) => (x.id === m.id ? { ...x, read } : x)));
    try {
      await dbFetch("/api/messages", {
        method: "PATCH",
        body: JSON.stringify({ id: m.id, read }),
      });
    } catch {
      // ignore
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await dbFetch(`/api/messages?id=${deleteTarget.id}`, { method: "DELETE" });
      toast.success("Message deleted");
      setMessages((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      if (selected?.id === deleteTarget.id) setSelected(null);
      setDeleteTarget(null);
    } catch {
      toast.error("Failed to delete");
    } finally {
      setDeleting(false);
    }
  };

  const unreadCount = messages.filter((m) => !m.read).length;

  return (
    <div className="view-fade min-h-[70vh]">
      <div className="border-b border-border bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-serif text-2xl md:text-3xl font-bold flex items-center gap-2">
              <MessageSquare className="h-6 w-6 text-primary" /> Messages
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {unreadCount > 0 ? `${unreadCount} unread of ${messages.length} total` : `${messages.length} total`}
            </p>
          </div>
          <Button variant="ghost" onClick={() => navigate({ name: "admin-dashboard" })} className="gap-1.5">
            <ArrowLeft className="h-4 w-4" /> Back to dashboard
          </Button>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 grid gap-6 md:grid-cols-5">
        {/* List */}
        <div className="md:col-span-2">
          <div className="rounded-2xl border border-border bg-card overflow-hidden">
            <div className="p-3 border-b border-border text-xs uppercase tracking-wider text-muted-foreground flex items-center justify-between">
              <span className="flex items-center gap-1.5"><Inbox className="h-3.5 w-3.5" /> Inbox</span>
              <span>{messages.length}</span>
            </div>
            {loading ? (
              <div className="p-3 space-y-2">
                {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
              </div>
            ) : messages.length === 0 ? (
              <div className="p-10 text-center">
                <Mail className="h-8 w-8 mx-auto text-muted-foreground/40" />
                <p className="mt-2 text-sm text-muted-foreground">No messages yet.</p>
              </div>
            ) : (
              <div className="divide-y divide-border max-h-[70vh] overflow-y-auto thin-scroll">
                {messages.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => { setSelected(m); if (!m.read) markRead(m, true); }}
                    className={`w-full text-left p-3 hover:bg-secondary/50 transition-colors ${selected?.id === m.id ? "bg-secondary/70" : ""}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-sm truncate ${!m.read ? "font-semibold text-foreground" : "text-foreground/80"}`}>
                        {m.name}
                      </span>
                      {!m.read && <span className="h-2 w-2 rounded-full bg-primary shrink-0" />}
                    </div>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                      {m.subject || "(no subject)"}
                    </p>
                    <p className="text-xs text-muted-foreground/70 mt-0.5">{formatDate(m.createdAt)}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Detail */}
        <div className="md:col-span-3">
          {selected ? (
            <div className="rounded-2xl border border-border bg-card p-6">
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-border">
                <div>
                  <h2 className="font-serif text-xl font-bold">{selected.subject || "(no subject)"}</h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    From <span className="font-medium text-foreground">{selected.name}</span>
                    {" <"}<a href={`mailto:${selected.email}`} className="text-primary hover:underline">{selected.email}</a>{">"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">{formatDate(selected.createdAt)}</p>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost" size="sm"
                    onClick={() => markRead(selected, !selected.read)}
                    title={selected.read ? "Mark as unread" : "Mark as read"}
                    className="h-8 w-8 p-0"
                  >
                    <MailOpen className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost" size="sm"
                    onClick={() => setDeleteTarget(selected)}
                    className="h-8 w-8 p-0 text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="prose-lumen mt-4 whitespace-pre-wrap text-foreground/90">
                {selected.message}
              </div>
              <div className="mt-6 pt-4 border-t border-border flex items-center gap-2">
                <Button asChild variant="outline" size="sm">
                  <a href={`mailto:${selected.email}?subject=Re: ${encodeURIComponent(selected.subject || "")}`} className="gap-1.5">
                    <Mail className="h-4 w-4" /> Reply by email
                  </a>
                </Button>
                <Badge variant={selected.read ? "secondary" : "default"}>
                  {selected.read ? "Read" : "Unread"}
                </Badge>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-border bg-card p-12 text-center">
              <Mail className="h-10 w-10 mx-auto text-muted-foreground/40" />
              <p className="mt-3 text-muted-foreground">
                {messages.length > 0 ? "Select a message to read." : "Your messages will appear here."}
              </p>
            </div>
          )}
        </div>
      </div>

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this message?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the message from {deleteTarget?.name}. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
