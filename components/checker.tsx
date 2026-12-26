"use client";

import { useRef, useState } from "react";
import { findExample } from "@/lib/examples";
import { runCheck, type Outcome } from "@/lib/outcome";
import { toResultView } from "@/lib/result-view";
import { LinkForm } from "./link-form";
import { Result } from "./result";
import { Wave } from "./wave";

type Props = { startLink: string; startOutcome: Outcome };

export function Checker({ startLink, startOutcome }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const latest = useRef(0);
  // `run` counts checks, so repeating the same link is still announced.
  const [{ outcome, run }, setResult] = useState({ outcome: startOutcome, run: 0 });
  const view = toResultView(outcome);

  async function check(link: string) {
    const thisRun = ++latest.current;
    const outcome = await runCheck(link);
    // Ignore an answer that arrives after a newer check has started.
    if (thisRun === latest.current) setResult({ outcome, run: thisRun });
  }

  function clear() {
    if (!input.current) return;
    input.current.value = "";
    input.current.focus();
  }

  const active = outcome.kind === "report" ? findExample(outcome.link) : undefined;

  return (
    <>
      <div className="bg-bait px-gutter">
        <div className="mx-auto max-w-page pt-[clamp(14px,2.4vw,34px)] pb-[clamp(20px,3vw,40px)]">
          <h1 className="mb-[clamp(18px,2.2vw,28px)] max-w-[15em] font-display text-hero text-balance">
            See what’s behind the bait
          </h1>
          <LinkForm inputRef={input} startLink={startLink} active={active} onCheck={check} />
        </div>
      </div>
      <Wave />
      <Result view={view} onClear={clear} />
      <p role="status" className="sr-only">
        {run > 0 && `${view.title}. ${view.say}${run % 2 ? "" : "\u00a0"}`}
      </p>
    </>
  );
}
