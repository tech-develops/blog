"use client";

import { useEffect, useRef, useState } from "react";
import { dbFetch } from "@/lib/client-fetch";
import { useApp } from "@/store/app-store";
import { RichTextEditor } from "@/components/blog/rich-text-editor";
import { excerptFromContent, slugify } from "@/lib/blog-utils";
import {
  ArrowLeft, Save, Eye, Loader2, ImagePlus, Trash2, Send, FileText, X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

interface EditorPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImage: string | null;
  category: string | null;
  tags: string | null;
  content: string;
  status: string;
}

export function PostEditorView({ postId }: { postId?: string }) {
  const { navigate } = useApp();
  const isEdit = !!postId;
  const fileRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState("");
  const [published, setPublished] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [coverUploading, setCoverUploading] = useState(false);

  useEffect(() => {
    if (!postId) return;
    (async () => {
      try {
        const res = await dbFetch(`/api/posts/${postId}`);
        if (!res.ok) throw new Error("Failed to load");
        const data = await res.json();
        const p: EditorPost = data.post;
        setTitle(p.title);
        setExcerpt(p.excerpt || "");
        setContent(p.content || "");
        setCoverImage(p.coverImage);
        setCategory(p.category || "");
        setTags(p.tags || "");
        setPublished(p.status === "PUBLISHED");
      } catch {
        toast.error("Failed to load post");
      } finally {
        setLoading(false);
      }
    })();
  }, [postId]);

  const onCoverUpload = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    setCoverUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await dbFetch("/api/upload", { method: "POST", body: fd });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "Upload failed");
      }
      const data = await res.json();
      setCoverImage(data.url);
      toast.success("Cover image uploaded");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setCoverUploading(false);
    }
  };

  const save = async (asStatus?: "DRAFT" | "PUBLISHED") => {
    if (!title.trim()) {
      toast.error("Please enter a title");
      return;
    }
    setSaving(true);
    const status = asStatus || (published ? "PUBLISHED" : "DRAFT");
    try {
      const body = {
        title,
        content,
        excerpt: excerpt.trim() || excerptFromContent(content),
        coverImage,
        category: category.trim() || null,
        tags: tags.trim() || null,
        status,
      };
      let res: Response;
      if (isEdit) {
        res = await dbFetch(`/api/posts/${postId}`, {
          method: "PUT",
          body: JSON.stringify(body),
        });
      } else {
        res = await dbFetch("/api/posts", {
          method: "POST",
          body: JSON.stringify(body),
        });
      }
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "Save failed");
      }
      const data = await res.json();
      toast.success(asStatus === "PUBLISHED" ? "Published!" : "Saved");
      if (!isEdit && data.post?.id) {
        navigate({ name: "admin-editor", postId: data.post.id });
      } else {
        setPublished(status === "PUBLISHED");
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="view-fade min-h-[70vh]">
      <div className="border-b border-border bg-secondary/40">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-5 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => navigate({ name: "admin-dashboard" })} className="gap-1.5">
              <ArrowLeft className="h-4 w-4" /> Dashboard
            </Button>
            <div>
              <h1 className="font-serif text-xl font-bold flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                {isEdit ? "Edit post" : "New post"}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => save("DRAFT")} disabled={saving} className="gap-1.5">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save draft
            </Button>
            <Button size="sm" onClick={() => save("PUBLISHED")} disabled={saving} className="gap-1.5">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              {published ? "Update & publish" : "Publish"}
            </Button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-8 space-y-6">
        {/* Title */}
        <div className="space-y-2">
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="An unmissable headline"
            className="text-xl font-serif font-bold h-12"
            maxLength={200}
          />
          {title && (
            <p className="text-xs text-muted-foreground">
              Slug: <code className="font-mono">/{slugify(title)}</code>
            </p>
          )}
        </div>

        {/* Excerpt */}
        <div className="space-y-2">
          <Label htmlFor="excerpt">Excerpt (optional)</Label>
          <Textarea
            id="excerpt"
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="A one-line summary shown on cards and at the top of the article."
            rows={2}
            maxLength={300}
          />
          <p className="text-xs text-muted-foreground">
            Leave empty to auto-generate from the article body.
          </p>
        </div>

        {/* Cover image */}
        <div className="space-y-2">
          <Label>Cover image (auto-compressed to WebP)</Label>
          <div className="rounded-xl border border-border overflow-hidden bg-card">
            {coverImage ? (
              <div className="relative">
                <img src={coverImage} alt="Cover" className="w-full max-h-72 object-cover" />
                <button
                  onClick={() => setCoverImage(null)}
                  className="absolute top-2 right-2 rounded-full bg-black/60 text-white p-1.5 hover:bg-black/80"
                  aria-label="Remove cover"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => fileRef.current?.click()}
                className="w-full p-8 flex flex-col items-center justify-center gap-2 text-muted-foreground hover:bg-secondary/50 transition-colors"
              >
                {coverUploading ? (
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                ) : (
                  <ImagePlus className="h-8 w-8" />
                )}
                <span className="text-sm font-medium">
                  {coverUploading ? "Uploading…" : "Click to upload cover image"}
                </span>
                <span className="text-xs text-muted-foreground">
                  Max 12MB • Resized to 1600px wide • WebP quality 78
                </span>
              </button>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onCoverUpload(f);
              e.target.value = "";
            }}
          />
          {coverImage && (
            <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()} className="gap-1.5">
              <ImagePlus className="h-4 w-4" /> Replace cover
            </Button>
          )}
        </div>

        {/* Category & tags */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Input
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g. Design, Tutorials, News"
              maxLength={60}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tags">Tags (comma-separated)</Label>
            <Input
              id="tags"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="design, typography, ux"
              maxLength={200}
            />
          </div>
        </div>

        {/* Rich text editor */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Article body</Label>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Badge variant={published ? "default" : "secondary"}>
                {published ? "Published" : "Draft"}
              </Badge>
              <span className="flex items-center gap-1.5">
                <Switch checked={published} onCheckedChange={setPublished} id="published" />
                <label htmlFor="published" className="cursor-pointer">
                  {published ? "Visible to readers" : "Hidden from readers"}
                </label>
              </span>
            </div>
          </div>
          <RichTextEditor
            value={content}
            onChange={setContent}
            placeholder="Tell your story. Use the toolbar to format text, upload images, insert tables and embed YouTube videos."
          />
        </div>

        <div className="flex items-center justify-between gap-3 pt-4 border-t border-border">
          <Button variant="ghost" onClick={() => navigate({ name: "admin-dashboard" })} className="gap-1.5">
            <ArrowLeft className="h-4 w-4" /> Back to dashboard
          </Button>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => save("DRAFT")} disabled={saving} className="gap-1.5">
              <Save className="h-4 w-4" /> Save draft
            </Button>
            <Button onClick={() => save("PUBLISHED")} disabled={saving} className="gap-1.5">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              {published ? "Update & publish" : "Publish"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
