import type { ResultView } from "@/lib/result-view";
import { shortenAddress } from "@/lib/link-text";

type Props = { views: ResultView[]; selected: number; onSelect: (index: number) => void };

/** Every link found in a message. Choosing one shows its result. */
export function LinkList({ views, selected, onSelect }: Props) {
  return (
    <div className="mb-4">
      <p id="links" className="mb-2 font-semibold">
        {views.length} links in this message, riskiest first
      </p>
      <ul aria-labelledby="links" className="flex flex-col gap-1.5">
        {views.map((view, index) => (
          <li key={index}>
            <button
              type="button"
              aria-pressed={index === selected}
              onClick={() => onSelect(index)}
              className="flex min-h-11 w-full flex-wrap items-baseline justify-between gap-x-4 rounded-[22px] border-2 border-white/60 px-[17px] py-2 text-left aria-pressed:border-white aria-pressed:bg-white aria-pressed:text-ink"
            >
              <span className="min-w-0 font-mono wrap-anywhere">
                {shortenAddress(view.scene.address)}
              </span>{" "}
              <span className="font-semibold">{view.short}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
