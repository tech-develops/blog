"use client";

import { useEffect, useState } from "react";
import { dbFetch } from "@/lib/client-fetch";
import { useApp } from "@/store/app-store";
import { formatDate } from "@/lib/blog-utils";
import {
  PenSquare, Pencil, Trash2, Plus, Eye, EyeOff, ArrowLeft, Loader2,
  LayoutDashboard, FileText, MessageSquare, LogOut, Settings, Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";

interface AdminPost {
  id: string;
  title: string;
  slug: string;
  status: string;
  category: string | null;
  views: number;
  publishedAt: string | null;
  updatedAt: string;
}

export function AdminDashboardView() {
  const { navigate, setAuthed } = useApp();
  const [posts, setPosts] = useState<AdminPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<AdminPost | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await dbFetch("/api/posts?status=all");
      const data = await res.json();
      if (Array.isArray(data.posts)) setPosts(data.posts);
    } catch {
      toast.error("Failed to load posts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const togglePublish = async (p: AdminPost) => {
    const newStatus = p.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    try {
      const res = await dbFetch(`/api/posts/${p.id}`, {
        method: "PUT",
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error("Failed");
      toast.success(newStatus === "PUBLISHED" ? "Post published" : "Moved to draft");
      load();
    } catch {
      toast.error("Failed to update status");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await dbFetch(`/api/posts/${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed");
      toast.success("Post deleted");
      setDeleteTarget(null);
      load();
    } catch {
      toast.error("Failed to delete");
    } finally {
      setDeleting(false);
    }
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    setAuthed(false);
    navigate({ name: "home" });
  };

  const filtered = posts.filter((p) =>
    !q || p.title.toLowerCase().includes(q.toLowerCase()) || (p.category || "").toLowerCase().includes(q.toLowerCase())
  );

  const publishedCount = posts.filter((p) => p.status === "PUBLISHED").length;
  const draftCount = posts.length - publishedCount;
  const totalViews = posts.reduce((s, p) => s + (p.views || 0), 0);

  return (
    <div className="view-fade min-h-[70vh]">
      <div className="border-b border-border bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h1 className="font-serif text-2xl md:text-3xl font-bold flex items-center gap-2">
                <LayoutDashboard className="h-6 w-6 text-primary" /> Admin Dashboard
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Manage your blog posts, settings and messages.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button onClick={() => navigate({ name: "admin-editor" })} className="gap-1.5">
                <Plus className="h-4 w-4" /> New Post
              </Button>
              <Button variant="outline" onClick={() => navigate({ name: "admin-messages" })} className="gap-1.5">
                <MessageSquare className="h-4 w-4" /> Messages
              </Button>
              <Button variant="ghost" onClick={() => navigate({ name: "home" })} className="gap-1.5">
                <ArrowLeft className="h-4 w-4" /> View site
              </Button>
              <Button variant="ghost" onClick={logout} className="gap-1.5 text-destructive">
                <LogOut className="h-4 w-4" /> Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <StatCard label="Total posts" value={posts.length} icon={<FileText className="h-5 w-5" />} />
          <StatCard label="Published" value={publishedCount} icon={<Eye className="h-5 w-5" />} />
          <StatCard label="Drafts" value={draftCount} icon={<PenSquare className="h-5 w-5" />} />
          <StatCard label="Total views" value={totalViews} icon={<Eye className="h-5 w-5" />} />
        </div>

        <div className="rounded-2xl border border-border bg-card overflow-hidden">
          <div className="flex items-center justify-between gap-4 p-4 border-b border-border flex-wrap">
            <h2 className="font-serif text-lg font-bold">All posts</h2>
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search posts…" className="pl-9 h-9" />
            </div>
          </div>

          {loading ? (
            <div className="p-4 space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center">
              <FileText className="h-10 w-10 mx-auto text-muted-foreground/40" />
              <p className="mt-3 text-muted-foreground">
                {posts.length === 0 ? "No posts yet. Create your first post." : "No matching posts."}
              </p>
              {posts.length === 0 && (
                <Button className="mt-4 gap-1.5" onClick={() => navigate({ name: "admin-editor" })}>
                  <Plus className="h-4 w-4" /> New Post
                </Button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-border">
              {filtered.map((p) => (
                <div key={p.id} className="p-4 flex items-center gap-4 hover:bg-secondary/30 transition-colors">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-medium truncate">{p.title}</h3>
                      <Badge variant={p.status === "PUBLISHED" ? "default" : "secondary"}>
                        {p.status === "PUBLISHED" ? "Published" : "Draft"}
                      </Badge>
                      {p.category && (
                        <Badge variant="outline">{p.category}</Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {p.status === "PUBLISHED" && p.publishedAt
                        ? `Published ${formatDate(p.publishedAt)}`
                        : `Updated ${formatDate(p.updatedAt)}`}
                      {" • "}
                      {p.views} view{p.views === 1 ? "" : "s"}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      variant="ghost" size="sm"
                      onClick={() => togglePublish(p)}
                      title={p.status === "PUBLISHED" ? "Unpublish" : "Publish"}
                      className="h-8 w-8 p-0"
                    >
                      {p.status === "PUBLISHED" ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                    <Button
                      variant="ghost" size="sm"
                      onClick={() => navigate({ name: "post", slug: p.slug })}
                      title="View"
                      className="h-8 w-8 p-0"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost" size="sm"
                      onClick={() => navigate({ name: "admin-editor", postId: p.id })}
                      title="Edit"
                      className="h-8 w-8 p-0"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost" size="sm"
                      onClick={() => setDeleteTarget(p)}
                      title="Delete"
                      className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this post?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete &quot;{deleteTarget?.title}&quot;.
              This action cannot be undone.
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

function StatCard({ label, value, icon }: { label: string; value: number; icon: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{label}</p>
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
          {icon}
        </span>
      </div>
      <p className="mt-2 font-serif text-3xl font-bold">{value}</p>
    </div>
  );
}
