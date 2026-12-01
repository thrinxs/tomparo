"use client";

import { useRef, useState } from "react";
import { Upload, X, Link, Loader2, ImageIcon } from "lucide-react";
import toast from "react-hot-toast";

interface Props {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  hint?: string;
}

export default function ImageUploader({ value, onChange, label, hint }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [urlMode, setUrlMode] = useState(false);
  const [urlInput, setUrlInput] = useState(value || "");

  const handleFile = async (file: File) => {
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/upload/portfolio-image", {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (!res.ok) return toast.error(data.error || "Upload failed");
      onChange(data.url);
      toast.success("Image uploaded!");
    } catch {
      toast.error("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const applyUrl = () => {
    if (!urlInput.trim()) return;
    onChange(urlInput.trim());
    setUrlMode(false);
    toast.success("Image URL set!");
  };

  return (
    <div className="space-y-2">
      {label && (
        <label className="text-xs font-semibold text-slate-600 block">
          {label}
          {hint && <span className="font-normal text-slate-400 ml-1">{hint}</span>}
        </label>
      )}

      {/* Preview */}
      {value && (
        <div className="relative w-full h-36 rounded-xl overflow-hidden border border-slate-200 bg-slate-50 group">
          <img src={value} alt="Cover" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="bg-white text-slate-700 text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-slate-100 transition"
            >
              Replace
            </button>
            <button
              type="button"
              onClick={() => { onChange(""); setUrlInput(""); }}
              className="bg-red-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-red-600 transition"
            >
              Remove
            </button>
          </div>
        </div>
      )}

      {/* Upload zone — only show if no image */}
      {!value && (
        <div
          onDrop={handleDrop}
          onDragOver={e => e.preventDefault()}
          onClick={() => !urlMode && inputRef.current?.click()}
          className={`w-full h-32 rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-2 transition cursor-pointer
            ${uploading ? "border-blue-300 bg-blue-50 cursor-wait" : "border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 bg-slate-50"}`}
        >
          {uploading ? (
            <>
              <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
              <p className="text-xs text-blue-500 font-medium">Uploading...</p>
            </>
          ) : (
            <>
              <ImageIcon className="w-6 h-6 text-slate-300" />
              <p className="text-xs text-slate-400 text-center">
                <span className="text-blue-500 font-medium">Click to upload</span> or drag & drop
              </p>
              <p className="text-xs text-slate-300">JPG, PNG, WEBP, GIF · max 5MB</p>
            </>
          )}
        </div>
      )}

      {/* Hidden file input */}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
      />

      {/* URL mode toggle */}
      {!urlMode ? (
        <button
          type="button"
          onClick={() => { setUrlMode(true); setUrlInput(value || ""); }}
          className="flex items-center gap-1 text-xs text-slate-400 hover:text-blue-500 transition"
        >
          <Link className="w-3 h-3" /> Use image URL instead
        </button>
      ) : (
        <div className="flex gap-2 items-center">
          <input
            type="url"
            value={urlInput}
            onChange={e => setUrlInput(e.target.value)}
            placeholder="https://..."
            className="flex-1 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="button"
            onClick={applyUrl}
            className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg transition font-medium"
          >
            Apply
          </button>
          <button
            type="button"
            onClick={() => setUrlMode(false)}
            className="text-slate-400 hover:text-slate-600 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
