"use client";
import React, { useState } from "react";
import { X, Plus } from "lucide-react";

export default function TagInput({
  label,
  value = "",
  onChange,
  placeholder = "Type and press Enter...",
  suggestions = [],
}) {
  const [draft, setDraft] = useState("");

  const tags = Array.isArray(value)
    ? value
    : String(value || "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

  const emit = (nextTags) => {
    if (Array.isArray(value)) {
      onChange(nextTags);
    } else {
      onChange(nextTags.join(", "));
    }
  };

  const addTag = (raw) => {
    const incoming = String(raw || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (!incoming.length) return;
    const merged = [...tags];
    for (const item of incoming) {
      if (!merged.some((t) => t.toLowerCase() === item.toLowerCase())) {
        merged.push(item);
      }
    }
    emit(merged);
    setDraft("");
  };

  const removeTag = (index) => {
    emit(tags.filter((_, i) => i !== index));
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(draft);
    } else if (e.key === "Backspace" && !draft && tags.length > 0) {
      removeTag(tags.length - 1);
    }
  };

  const unusedSuggestions = suggestions.filter(
    (s) => !tags.some((t) => t.toLowerCase() === s.toLowerCase())
  );

  return (
    <div className="space-y-2">
      {label && (
        <label className="block font-bold text-[#526680] dark:text-slate-300">
          {label}
        </label>
      )}

      <div className="p-2.5 rounded-xl bg-[#F7FAFE] dark:bg-[#021329] border border-[#DCE8F6] dark:border-[#123361] focus-within:border-[#0084FF] focus-within:bg-white dark:focus-within:bg-[#051B38] transition-colors space-y-2">
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag, idx) => (
              <span
                key={`${tag}-${idx}`}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#0084FF]/10 text-[#006EE6] dark:text-[#38A3FF] border border-[#0084FF]/20"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => removeTag(idx)}
                  aria-label={`Remove ${tag}`}
                  className="hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer"
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="flex-1 bg-transparent text-xs text-[#041E42] dark:text-slate-200 placeholder:text-[#94A8C4] focus:outline-none py-1 px-1"
          />
          {draft.trim() && (
            <button
              type="button"
              onClick={() => addTag(draft)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0084FF] hover:bg-[#006EE6] text-white text-[11px] font-bold cursor-pointer"
            >
              <Plus size={12} /> Add
            </button>
          )}
        </div>
      </div>

      {unusedSuggestions.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span className="text-[10px] font-semibold text-[#526680] dark:text-slate-400">
            Quick add:
          </span>
          {unusedSuggestions.slice(0, 8).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => addTag(s)}
              className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-white dark:bg-[#051B38] border border-[#DCE8F6] dark:border-[#123361] text-[#3B4F6B] dark:text-slate-300 hover:border-[#0084FF] hover:text-[#0084FF] transition-colors cursor-pointer"
            >
              + {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
