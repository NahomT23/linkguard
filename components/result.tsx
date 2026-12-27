import type { ReactNode, Ref } from "react";
import type { ResultView, Scene } from "@/lib/result-view";
import { CopyButton } from "./copy-button";
import { LinkParts } from "./link-parts";
import { CalmScene } from "./scenes/calm-scene";
import { EyesScene } from "./scenes/eyes-scene";
import { FishScene } from "./scenes/fish-scene";

type Props = {
  view: ResultView;
  /** Changes with every result, so that its scene plays from the start. */
  sceneKey: string;
  onClear: () => void;
  ref?: Ref<HTMLDivElement>;
  children?: ReactNode;
};

export function Result({ view, sceneKey, onClear, ref, children }: Props) {
  const { title, say, scene, parts, why, copyText } = view;

  return (
    <section
      aria-label="Result"
      className="bg-linear-to-b/srgb from-lagoon to-deep px-gutter pb-[clamp(36px,5vw,72px)] text-white"
    >
      {/* On phones the scene sits between the verdict and the details. */}
      <div className="mx-auto grid max-w-page grid-cols-[minmax(0,1fr)] gap-x-[clamp(24px,4vw,56px)] pt-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:grid-rows-[auto_1fr] md:pt-6">
        <div ref={ref} className="scroll-my-4">
          {children}
          <h2
            key={sceneKey}
            className={`mb-2 origin-left animate-pop font-display text-result text-balance ${scene.kind === "fish" ? "text-bait" : ""}`}
          >
            {title}
          </h2>
          <p className="mb-4 max-w-[34em] text-[18px] leading-snug wrap-anywhere md:text-[19px]">
            {say}
          </p>
        </div>
        <div className="@container mb-4 md:col-start-2 md:row-span-2 md:row-start-1">
          <div key={sceneKey} className="relative aspect-[640/470] w-full">
            <SeaScene scene={scene} />
          </div>
        </div>
        <div>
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
              className="min-h-[50px] rounded-[25px] bg-bait px-6 font-bold text-ink transition-transform active:scale-95"
            >
              Check another
            </button>
            {copyText && <CopyButton key={copyText} text={copyText} />}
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
