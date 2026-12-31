"use client";

import { useRef } from "react";
import { readQr } from "@/lib/read-qr";

type Props = { onRead: (text: string) => void; onProblem: () => void };

/** Reads a QR code from a picture. Phones also offer to take a photo. */
export function QrButton({ onRead, onProblem }: Props) {
  const input = useRef<HTMLInputElement>(null);

  async function read(picture: File | undefined) {
    if (!picture) return;
    try {
      onRead(await readQr(picture));
    } catch {
      onProblem();
    }
  }

  return (
    <>
      <button
        type="button"
        aria-label="Check a QR code"
        onClick={() => input.current?.click()}
        className="flex h-11 min-w-11 flex-none items-center justify-center gap-2 rounded-full text-[16px] font-semibold hover:bg-sky-ink/8 sm:px-3.5"
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-5 fill-sky-ink">
          <path d="M0 0H7V7H0ZM2 2V5H5V2ZM9 0H16V7H9ZM11 2V5H14V2ZM0 9H7V16H0ZM2 11V14H5V11ZM9 9H12V12H9ZM13 13H16V16H13ZM13 9H16V11H13ZM9 13H11V16H9Z" fillRule="evenodd" />
        </svg>
        <span className="max-sm:hidden">QR code</span>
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
    </>
  );
}
