"use client";

import { useEffect, useRef, useState } from "react";
import {
  MDXEditor,
  type MDXEditorMethods,
  headingsPlugin,
  listsPlugin,
  quotePlugin,
  thematicBreakPlugin,
  linkPlugin,
  linkDialogPlugin,
  imagePlugin,
  tablePlugin,
  markdownShortcutPlugin,
  toolbarPlugin,
  BoldItalicUnderlineToggles,
  BlockTypeSelect,
  ListsToggle,
  CreateLink,
  InsertImage,
  InsertTable,
  InsertThematicBreak,
  UndoRedo,
  Separator,
  DiffSourceToggleWrapper,
  diffSourcePlugin,
  codeBlockPlugin,
  frontmatterPlugin,
} from "@mdxeditor/editor";
import "@mdxeditor/editor/style.css";
import { ImagePlus, Youtube, Loader2, X, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import { dbFetch } from "@/lib/client-fetch";
import { toast } from "sonner";

interface RichTextEditorProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}

export function RichTextEditor({ value, onChange, placeholder }: RichTextEditorProps) {
  const ref = useRef<MDXEditorMethods>(null);
  const [youtubeOpen, setYoutubeOpen] = useState(false);
  const [ytUrl, setYtUrl] = useState("");
  const [ytLoading, setYtLoading] = useState(false);
  const [ytPreview, setYtPreview] = useState<null | {
    title: string;
    thumbnail: string;
    author: string;
    videoId: string;
    embedUrl: string;
  }>(null);

  // image upload handler used by imagePlugin
  const imageUploadHandler = async (image: File): Promise<string> => {
    const fd = new FormData();
    fd.append("file", image);
    const res = await dbFetch("/api/upload", { method: "POST", body: fd });
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      throw new Error(d.error || "Upload failed");
    }
    const data = await res.json();
    return data.url;
  };

  const insertYoutube = async () => {
    if (!ytUrl.trim()) return;
    setYtLoading(true);
    try {
      const res = await dbFetch("/api/youtube", {
        method: "POST",
        body: JSON.stringify({ url: ytUrl.trim() }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "Failed to fetch video info");
      }
      const data = await res.json();
      setYtPreview({
        title: data.title,
        thumbnail: data.thumbnail,
        author: data.author,
        videoId: data.videoId,
        embedUrl: data.embedUrl,
      });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to fetch video");
    } finally {
      setYtLoading(false);
    }
  };

  const confirmYoutube = () => {
    if (!ytPreview) return;
    // Insert as a special markdown directive that the renderer will turn into an iframe.
    // Format: :::youtube VIDEO_ID | Title | Author :::
    const marker = `:::youtube ${ytPreview.videoId} | ${ytPreview.title.replace(/\|/g, "/")} | ${ytPreview.author || ""}`;
    ref.current?.insertMarkdown(`\n\n${marker}\n\n`);
    // Backup: also update parent state directly in case onChange doesn't fire for insertMarkdown
    onChange(((typeof value === "string" ? value : "") + "\n\n" + marker + "\n\n").trimStart());
    toast.success("YouTube video inserted");
    setYoutubeOpen(false);
    setYtUrl("");
    setYtPreview(null);
  };

  return (
    <div className="rich-text-editor-wrapper rounded-xl border border-border bg-background overflow-hidden">
      <MDXEditor
        ref={ref}
        markdown={value}
        onChange={onChange}
        placeholder={placeholder || "Start writing your story…"}
        contentEditableClassName="prose-lumen min-h-[400px] px-5 py-4"
        plugins={[
          headingsPlugin(),
          listsPlugin(),
          quotePlugin(),
          thematicBreakPlugin(),
          linkPlugin(),
          linkDialogPlugin(),
          imagePlugin({ imageUploadHandler }),
          tablePlugin(),
          markdownShortcutPlugin(),
          codeBlockPlugin(),
          frontmatterPlugin(),
          diffSourcePlugin(),
          toolbarPlugin({
            toolbarContents: () => (
              <>
                <UndoRedo />
                <Separator />
                <BoldItalicUnderlineToggles />
                <Separator />
                <BlockTypeSelect />
                <Separator />
                <ListsToggle />
                <Separator />
                <CreateLink />
                <InsertImage />
                <InsertTable />
                <InsertThematicBreak />
                <Separator />
                <button
                  type="button"
                  onClick={() => setYoutubeOpen(true)}
                  title="Insert YouTube video"
                  className="inline-flex items-center justify-center h-7 px-1.5 rounded text-foreground/70 hover:bg-secondary"
                >
                  <Youtube className="h-4 w-4" />
                </button>
              </>
            ),
          }),
        ]}
      />

      {/* YouTube dialog */}
      <Dialog open={youtubeOpen} onOpenChange={(o) => {
        setYoutubeOpen(o);
        if (!o) { setYtUrl(""); setYtPreview(null); }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Youtube className="h-5 w-5 text-red-600" /> Insert YouTube video
            </DialogTitle>
            <DialogDescription>
              Paste a YouTube link — we&apos;ll fetch the thumbnail and title automatically.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2">
            <Label htmlFor="yt-url">YouTube URL</Label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="yt-url"
                  value={ytUrl}
                  onChange={(e) => setYtUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=…"
                  className="pl-9"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") { e.preventDefault(); insertYoutube(); }
                  }}
                />
              </div>
              <Button onClick={insertYoutube} disabled={ytLoading || !ytUrl.trim()} className="gap-1.5">
                {ytLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Youtube className="h-4 w-4" />}
                Fetch
              </Button>
            </div>

            {ytPreview && (
              <div className="rounded-xl border border-border overflow-hidden">
                <div className="relative aspect-video bg-secondary">
                  <img src={ytPreview.thumbnail} alt={ytPreview.title} className="h-full w-full object-cover" />
                  <button
                    onClick={() => setYtPreview(null)}
                    className="absolute top-2 right-2 rounded-full bg-black/60 text-white p-1 hover:bg-black/80"
                    aria-label="Clear preview"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
                <div className="p-3">
                  <p className="font-medium text-sm line-clamp-1">{ytPreview.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{ytPreview.author}</p>
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setYoutubeOpen(false)}>Cancel</Button>
            <Button onClick={confirmYoutube} disabled={!ytPreview} className="gap-1.5">
              <ImagePlus className="h-4 w-4" /> Insert video
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Suppress unused-import warning for DiffSourceToggleWrapper if not directly used in toolbar
void DiffSourceToggleWrapper;
