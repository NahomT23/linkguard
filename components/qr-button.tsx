"use client";

import { useRef, useState } from "react";
import { readQr } from "@/lib/read-qr";

/** Reads a QR code from a picture. Phones also offer to take a photo. */
export function QrButton({ onRead }: { onRead: (text: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [problem, setProblem] = useState("");

  async function read(picture: File | undefined) {
    if (!picture) return;
    setProblem("");
    try {
      onRead(await readQr(picture));
    } catch {
      setProblem("We couldn’t read a QR code in that picture. Try a closer, sharper one.");
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => input.current?.click()}
        className="min-h-11 rounded-[22px] border-2 border-ink px-[17px] font-semibold"
      >
        Check a QR code
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        aria-label="Picture of a QR code"
        onChange={(event) => {
          void read(event.target.files?.[0]);
          // Lets the same picture be chosen again.
          event.target.value = "";
        }}
      />
      <p role="alert" className="basis-full font-semibold empty:hidden">
        {problem}
      </p>
    </>
  );
}
