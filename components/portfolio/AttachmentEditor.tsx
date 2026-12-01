"use client";

import { useRef, useState } from "react";
import {
  Trash2, Plus, Link, FileText, Music, ExternalLink,
  Upload, Loader2, File, Image, Video, Archive,
} from "lucide-react";
import toast from "react-hot-toast";

export type AttachmentType = "image" | "video" | "audio" | "pdf" | "doc" | "archive" | "link" | "other";

export interface Attachment {
  id: string;
  type: AttachmentType;
  title: string;
  url: string;
  description?: string;
  fileSize?: number;
}

interface Props {
  attachments: Attachment[];
  onChange: (attachments: Attachment[]) => void;
}

function detectType(mimeType: string, filename: string): AttachmentType {
  if (mimeType.startsWith("image/")) return "image";
  if (mimeType.startsWith("video/")) return "video";
  if (mimeType.startsWith("audio/")) return "audio";
  if (mimeType === "application/pdf") return "pdf";
  if (mimeType.includes("word") || mimeType.includes("document") || filename.endsWith(".doc") || filename.endsWith(".docx")) return "doc";
  if (mimeType.includes("zip") || mimeType.includes("archive") || filename.endsWith(".zip") || filename.endsWith(".rar")) return "archive";
  return "other";
}

function detectTypeFromUrl(url: string): AttachmentType {
  const lower = url.toLowerCase();
  if (lower.match(/\.(jpg|jpeg|png|webp|gif|svg)$/)) return "image";
  if (lower.match(/\.(mp4|mov|avi|webm)$/) || lower.includes("youtube") || lower.includes("vimeo")) return "video";
  if (lower.match(/\.(mp3|wav|ogg|m4a)$/) || lower.includes("soundcloud") || lower.includes("spotify")) return "audio";
  if (lower.match(/\.pdf$/)) return "pdf";
  if (lower.match(/\.(doc|docx)$/)) return "doc";
  if (lower.match(/\.(zip|rar|tar|gz)$/)) return "archive";
  return "link";
}

const TYPE_ICONS: Record<AttachmentType, React.ElementType> = {
  image: Image,
  video: Video,
  audio: Music,
  pdf: FileText,
  doc: FileText,
  archive: Archive,
  link: Link,
  other: File,
};

const TYPE_COLORS: Record<AttachmentType, string> = {
  image: "text-green-400",
  video: "text-blue-400",
  audio: "text-purple-400",
  pdf: "text-red-400",
  doc: "text-blue-300",
  archive: "text-amber-400",
  link: "text-slate-400",
  other: "text-slate-400",
};

const TYPE_LABELS: Record<AttachmentType, string> = {
  image: "Image",
  video: "Video",
  audio: "Audio",
  pdf: "PDF",
  doc: "Document",
  archive: "Archive",
  link: "Link",
  other: "File",
};

function formatSize(bytes?: number): string {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
}

export default function AttachmentEditor({ attachments, onChange }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [urlMode, setUrlMode] = useState(false);
  const [urlForm, setUrlForm] = useState({ title: "", url: "", description: "" });

  const uploadFiles = async (files: FileList) => {
    setUploading(true);
    const newAttachments: Attachment[] = [];
    for (const file of Array.from(files)) {
      if (file.size > 20 * 1024 * 1024) {
        toast.error(`${file.name} is over 20MB — skipped`);
        continue;
      }
      try {
        const form = new FormData();
        form.append("file", file);
        const res = await fetch("/api/upload/portfolio-image", {
          method: "POST",
          body: form,
        });
        const data = await res.json();
        if (!res.ok) { toast.error(data.error || `Failed to upload ${file.name}`); continue; }
        newAttachments.push({
          id: crypto.randomUUID(),
          type: detectType(file.type, file.name),
          title: file.name,
          url: data.url,
          fileSize: file.size,
        });
      } catch {
        toast.error(`Failed to upload ${file.name}`);
      }
    }
    if (newAttachments.length > 0) {
      onChange([...attachments, ...newAttachments]);
      toast.success(`${newAttachments.length} file${newAttachments.length > 1 ? "s" : ""} uploaded!`);
    }
    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const addUrl = () => {
    if (!urlForm.title.trim() || !urlForm.url.trim()) return;
    onChange([...attachments, {
      id: crypto.randomUUID(),
      type: detectTypeFromUrl(urlForm.url),
      title: urlForm.title.trim(),
      url: urlForm.url.trim(),
      description: urlForm.description.trim(),
    }]);
    setUrlForm({ title: "", url: "", description: "" });
    setUrlMode(false);
  };

  const remove = (id: string) => onChange(attachments.filter(a => a.id !== id));

  const inputCls = "w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500";

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-slate-600">
          Attachments
          {attachments.length > 0 && (
            <span className="ml-1.5 bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded-full text-xs font-medium">
              {attachments.length}
            </span>
          )}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => { setUrlMode(false); fileInputRef.current?.click(); }}
            disabled={uploading}
            className="flex items-center gap-1 text-xs text-blue-500 hover:text-blue-600 transition font-medium"
          >
            {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
            Upload
          </button>
          <span className="text-slate-300 text-xs">|</span>
          <button
            type="button"
            onClick={() => setUrlMode(v => !v)}
            className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700 transition"
          >
            <Link className="w-3.5 h-3.5" /> Add URL
          </button>
        </div>
      </div>

      {/* Hidden multi-file input — any type */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="*/*"
        className="hidden"
        onChange={e => { if (e.target.files?.length) uploadFiles(e.target.files); }}
      />

      {/* URL form */}
      {urlMode && (
        <div className="bg-slate-50 rounded-xl p-3 space-y-2 border border-slate-200">
          <input
            type="text"
            value={urlForm.title}
            onChange={e => setUrlForm(f => ({ ...f, title: e.target.value }))}
            placeholder="Title *"
            className={inputCls}
          />
          <input
            type="url"
            value={urlForm.url}
            onChange={e => setUrlForm(f => ({ ...f, url: e.target.value }))}
            placeholder="https://... *"
            className={inputCls}
          />
          <input
            type="text"
            value={urlForm.description}
            onChange={e => setUrlForm(f => ({ ...f, description: e.target.value }))}
            placeholder="Description (optional)"
            className={inputCls}
          />
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={addUrl}
              disabled={!urlForm.title.trim() || !urlForm.url.trim()}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-xs font-semibold py-2 rounded-lg transition"
            >
              Add Link
            </button>
            <button
              type="button"
              onClick={() => setUrlMode(false)}
              className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold py-2 rounded-lg transition"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Upload drop zone — shown when no attachments and not in url mode */}
      {attachments.length === 0 && !urlMode && (
        <div
          onClick={() => fileInputRef.current?.click()}
          onDrop={e => { e.preventDefault(); if (e.dataTransfer.files.length) uploadFiles(e.dataTransfer.files); }}
          onDragOver={e => e.preventDefault()}
          className="w-full h-24 rounded-xl border-2 border-dashed border-slate-200 hover:border-blue-400 hover:bg-blue-50/30 flex flex-col items-center justify-center gap-1 cursor-pointer transition"
        >
          {uploading ? (
            <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
          ) : (
            <>
              <Upload className="w-5 h-5 text-slate-300" />
              <p className="text-xs text-slate-400">
                <span className="text-blue-500 font-medium">Click to upload</span> or drag & drop any file
              </p>
              <p className="text-xs text-slate-300">Images, PDFs, audio, video, docs — max 20MB each</p>
            </>
          )}
        </div>
      )}

      {/* Attachment list */}
      {attachments.length > 0 && (
        <div className="space-y-1.5">
          {attachments.map(a => {
            const Icon = TYPE_ICONS[a.type];
            return (
              <div key={a.id} className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 group">
                <Icon className={`w-4 h-4 shrink-0 ${TYPE_COLORS[a.type]}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-700 font-medium truncate">{a.title}</p>
                  {a.description && <p className="text-xs text-slate-400 truncate">{a.description}</p>}
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">{TYPE_LABELS[a.type]}</span>
                    {a.fileSize && <span className="text-xs text-slate-300">· {formatSize(a.fileSize)}</span>}
                  </div>
                </div>
                <a href={a.url} target="_blank" rel="noreferrer"
                  className="p-1 text-slate-400 hover:text-blue-500 transition shrink-0">
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button type="button" onClick={() => remove(a.id)}
                  className="p-1 text-slate-300 hover:text-red-500 transition shrink-0">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}

          {/* + Add more button */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="w-full flex items-center justify-center gap-1.5 py-2 border border-dashed border-slate-200 hover:border-blue-400 hover:bg-blue-50/30 rounded-lg text-xs text-slate-400 hover:text-blue-500 transition"
          >
            {uploading
              ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Uploading...</>
              : <><Plus className="w-3.5 h-3.5" /> Add more files</>
            }
          </button>
        </div>
      )}
    </div>
  );
}
