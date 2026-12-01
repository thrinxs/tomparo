"use client";

import { useState } from "react";
import { Trash2, Plus, Link, FileText, Music } from "lucide-react";

export type AttachmentType = "pdf" | "audio" | "link";

export interface Attachment {
  id: string;
  type: AttachmentType;
  title: string;
  url: string;
  description?: string;
}

interface Props {
  attachments: Attachment[];
  onChange: (attachments: Attachment[]) => void;
}

const TYPE_ICONS = { pdf: FileText, audio: Music, link: Link };
const TYPE_LABELS = { pdf: "PDF", audio: "Audio", link: "Link" };

export default function AttachmentEditor({ attachments, onChange }: Props) {
  const [form, setForm] = useState<{
    type: AttachmentType;
    title: string;
    url: string;
    description: string;
  }>({ type: "link", title: "", url: "", description: "" });
  const [adding, setAdding] = useState(false);

  const add = () => {
    if (!form.title.trim() || !form.url.trim()) return;
    onChange([
      ...attachments,
      {
        id: crypto.randomUUID(),
        type: form.type,
        title: form.title.trim(),
        url: form.url.trim(),
        description: form.description.trim(),
      },
    ]);
    setForm({ type: "link", title: "", url: "", description: "" });
    setAdding(false);
  };

  const remove = (id: string) => onChange(attachments.filter((a) => a.id !== id));

  const inputCls =
    "w-full bg-white/10 border border-white/15 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500";

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-white/80">Attachments</p>
        {!adding && (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Attachment
          </button>
        )}
      </div>

      {attachments.length > 0 && (
        <div className="space-y-2">
          {attachments.map((a) => {
            const Icon = TYPE_ICONS[a.type];
            return (
              <div
                key={a.id}
                className="flex items-center gap-2 bg-white/5 rounded-lg px-3 py-2"
              >
                <Icon className="w-4 h-4 text-white/50 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{a.title}</p>
                  {a.description && (
                    <p className="text-xs text-white/40 truncate">{a.description}</p>
                  )}
                  <p className="text-xs text-white/30 truncate">{a.url}</p>
                </div>
                <span className="text-xs text-white/40 shrink-0 bg-white/10 px-2 py-0.5 rounded-full">
                  {TYPE_LABELS[a.type]}
                </span>
                <button
                  type="button"
                  onClick={() => remove(a.id)}
                  className="text-red-400 hover:text-red-300 transition-colors ml-1 shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {adding && (
        <div className="bg-white/5 rounded-xl p-4 space-y-3 border border-white/10">
          <div className="flex gap-2">
            {(["link", "pdf", "audio"] as AttachmentType[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setForm((f) => ({ ...f, type: t }))}
                className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  form.type === t
                    ? "bg-blue-600 text-white"
                    : "bg-white/10 text-white/60 hover:bg-white/15"
                }`}
              >
                {TYPE_LABELS[t]}
              </button>
            ))}
          </div>

          <div>
            <label className="text-xs text-white/60 mb-1 block">Title *</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder={
                form.type === "pdf"
                  ? "e.g. Case Study PDF"
                  : form.type === "audio"
                  ? "e.g. Podcast Demo"
                  : "e.g. Live Site"
              }
              className={inputCls}
            />
          </div>

          <div>
            <label className="text-xs text-white/60 mb-1 block">
              URL *{" "}
              {form.type === "audio" && (
                <span className="text-white/30">
                  (SoundCloud, Spotify, or direct .mp3)
                </span>
              )}
              {form.type === "pdf" && (
                <span className="text-white/30">(Google Drive, Dropbox, or direct link)</span>
              )}
            </label>
            <input
              type="url"
              value={form.url}
              onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))}
              placeholder="https://..."
              className={inputCls}
            />
          </div>

          <div>
            <label className="text-xs text-white/60 mb-1 block">
              Description{" "}
              <span className="text-white/30">(optional)</span>
            </label>
            <input
              type="text"
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
              placeholder="Short description..."
              className={inputCls}
            />
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={add}
              disabled={!form.title.trim() || !form.url.trim()}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium py-2 rounded-lg transition-colors"
            >
              Add
            </button>
            <button
              type="button"
              onClick={() => {
                setAdding(false);
                setForm({ type: "link", title: "", url: "", description: "" });
              }}
              className="flex-1 bg-white/10 hover:bg-white/15 text-white/70 text-sm font-medium py-2 rounded-lg transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {attachments.length === 0 && !adding && (
        <p className="text-xs text-white/30 text-center py-2">
          No attachments yet — add a PDF, audio link, or external URL.
        </p>
      )}
    </div>
  );
}
