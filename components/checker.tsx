"use client";

import { useEffect, useRef, useState } from "react";
import { findExample } from "@/lib/examples";
import { prepareOffline, takeSharedText } from "@/lib/offline";
import { runCheck, type Outcomes } from "@/lib/outcome";
import { toResultView } from "@/lib/result-view";
import { LinkForm } from "./link-form";
import { LinkList } from "./link-list";
import { Result } from "./result";
import { Wave } from "./wave";

type Props = { startLink: string; startOutcomes: Outcomes };

export function Checker({ startLink, startOutcomes }: Props) {
  const input = useRef<HTMLTextAreaElement>(null);
  const latest = useRef(0);
  // `run` counts checks, so repeating the same link is still announced.
  const [{ outcomes, selected, run }, setResult] = useState({
    outcomes: startOutcomes,
    selected: 0,
    run: 0,
  });
  const views = outcomes.map(toResultView);
  const view = views[selected];

  async function check(text: string) {
    const thisRun = ++latest.current;
    const outcomes = await runCheck(text);
    // Ignore an answer that arrives after a newer check has started.
    if (thisRun === latest.current) setResult({ outcomes, selected: 0, run: thisRun });
  }

  useEffect(() => {
    const shared = takeSharedText();
    if (shared && input.current) {
      input.current.value = shared;
      void check(shared);
    }
    // Checks still work without this while there is a connection.
    prepareOffline().catch(() => {});
  }, []);

  function clear() {
    if (!input.current) return;
    input.current.value = "";
    input.current.focus();
  }

  const [only] = outcomes;
  const active =
    outcomes.length === 1 && only.kind === "report" ? findExample(only.link) : undefined;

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
      <Result view={view} onClear={clear}>
        {views.length > 1 && (
          <LinkList
            views={views}
            selected={selected}
            onSelect={(selected) => setResult({ outcomes, selected, run })}
          />
        )}
      </Result>
      <p role="status" className="sr-only">
        {run > 0 &&
          `${views.length > 1 ? `Link ${selected + 1} of ${views.length}. ` : ""}${view.title}. ${view.say}${run % 2 ? "" : "\u00a0"}`}
      </p>
    </>
  );
}
