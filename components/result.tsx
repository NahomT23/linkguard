import type { ReactNode } from "react";
import type { ResultView, Scene } from "@/lib/result-view";
import { CopyButton } from "./copy-button";
import { LinkParts } from "./link-parts";
import { CalmScene } from "./scenes/calm-scene";
import { EyesScene } from "./scenes/eyes-scene";
import { FishScene } from "./scenes/fish-scene";

type Props = { view: ResultView; onClear: () => void; children?: ReactNode };

export function Result({ view, onClear, children }: Props) {
  const { title, say, scene, parts, why, copyText } = view;

  return (
    <section
      aria-label="Result"
      className="bg-linear-to-b/srgb from-lagoon to-deep px-gutter pb-[clamp(36px,5vw,72px)] text-white"
    >
      <div className="mx-auto flex max-w-page flex-wrap-reverse items-center gap-x-[clamp(24px,4vw,56px)] gap-y-2">
        <div className="min-w-0 flex-[1_1_380px]">
          {children}
          <h2
            className={`mb-3 font-display text-result text-balance ${scene.kind === "fish" ? "text-bait" : ""}`}
          >
            {title}
          </h2>
          <p className="mb-5 max-w-[34em] text-[19px] wrap-anywhere">{say}</p>
          <LinkParts parts={parts} />
          {why.length > 0 && (
            <>
              <h3 className="mb-1.5 font-bold">Why</h3>
              <ul className="mb-6">
                {why.map((message) => (
                  <li key={message} className="border-t border-white/28 py-[11px] wrap-anywhere">
                    {message}
                  </li>
                ))}
              </ul>
            </>
          )}
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={onClear}
              className="min-h-[50px] rounded-[25px] bg-bait px-6 font-bold text-ink"
            >
              Check another
            </button>
            {copyText && <CopyButton key={copyText} text={copyText} />}
          </div>
        </div>
        <div className="@container min-w-0 flex-[1_1_440px]">
          <div className="relative aspect-[640/470] w-full">
            <SeaScene scene={scene} />
          </div>
        </div>
      </div>
    </section>
  );
}

function SeaScene({ scene }: { scene: Scene }) {
  switch (scene.kind) {
    case "fish":
      return <FishScene address={scene.address} bait={scene.bait} note={scene.note} />;
    case "eyes":
      return <EyesScene address={scene.address} note={scene.note} />;
    case "calm":
      return <CalmScene address={scene.address} />;
  }
}
