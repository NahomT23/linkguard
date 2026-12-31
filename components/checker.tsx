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
  const result = useRef<HTMLDivElement>(null);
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

  useEffect(() => {
    if (run === 0) return;
    // Does nothing when the verdict is already on the screen.
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    result.current?.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
  }, [run]);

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
      <div className="bg-sky px-gutter text-sky-ink">
        <div className="mx-auto max-w-page pt-1 pb-2 sm:pt-3 sm:pb-4">
          <h1 className="mb-2 font-display text-hero text-sky-title sm:mb-3">
            See what’s behind the bait
          </h1>
          <LinkForm inputRef={input} startLink={startLink} active={active} onCheck={check} />
        </div>
      </div>
      <Wave run={run} />
      <Result ref={result} view={view} sceneKey={`${run}-${selected}`} onClear={clear}>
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
