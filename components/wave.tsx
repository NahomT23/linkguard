"use client";

import { useEffect, useRef } from "react";

// Eight identical waves. Sliding by half the width ends where it began.
const WAVES = `M0 0H2880V28${"c-60 28-120 28-180 0c-60-28-120-28-180 0".repeat(8)}Z`;

/** The rolling waterline. It swells each time `run` changes. */
export function Wave({ run }: { run: number }) {
  const water = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (run === 0 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    water.current?.animate(
      { transform: ["scaleY(1)", "scaleY(1.25)", "scaleY(0.9)", "scaleY(1)"] },
      { duration: 1200, easing: "ease-in-out" },
    );
  }, [run]);

  return (
    <div aria-hidden="true" className="relative z-10 -mt-px h-[clamp(26px,3.4vw,48px)] bg-lagoon">
      <div ref={water} className="absolute inset-0 origin-top">
        <WaveLayer className="h-[135%] animate-roll-back opacity-40" />
        <WaveLayer className="h-full animate-roll" />
      </div>
    </div>
  );
}

function WaveLayer({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 2880 60"
      preserveAspectRatio="none"
      className={`absolute top-0 left-0 w-[max(200%,1900px)] max-w-none ${className}`}
    >
      <path className="fill-bait" d={WAVES} />
    </svg>
  );
}
