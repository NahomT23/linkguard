"use client";

import { useState } from "react";

export function CopyButton({ text }: { text: string }) {
  const [label, setLabel] = useState("Copy a safe-to-share version");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setLabel("Copied");
    } catch {
      setLabel("Couldn’t copy");
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="min-h-[50px] rounded-[25px] border-2 border-white px-[22px] font-semibold text-white"
    >
      <span aria-live="polite">{label}</span>
    </button>
  );
}
