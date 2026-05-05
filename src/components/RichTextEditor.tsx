
"use client";
import { useState } from 'react';

// Placeholder for a real rich text editor (e.g., TipTap or Quill)
export default function RichTextEditor({ value, onChange }: { value: string; onChange: (val: string) => void }) {
  const [content, setContent] = useState(value);

  // Replace this with a real editor integration
  return (
    <textarea
      className="w-full min-h-[200px] p-2 border border-zinc-200 dark:border-zinc-700 rounded bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100"
      value={content}
      onChange={e => {
        setContent(e.target.value);
        onChange(e.target.value);
      }}
      placeholder="Write your article..."
    />
  );
}
