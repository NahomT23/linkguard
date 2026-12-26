import type { Part, PartKind } from "@/lib/link-text";

const REAL = "inline-block max-w-full font-bold leading-[1.6] text-ink";

const STYLES: Record<PartKind, string> = {
  rest: "text-foam",
  bait: "text-bait line-through decoration-2",
  real: `${REAL} rounded-md bg-white px-[7px]`,
  fake: `${REAL} rounded-l-md bg-bait pr-0.5 pl-[7px]`,
  real_end: `${REAL} rounded-r-md bg-white pr-[7px] pl-0.5`,
};

/** The checked link as plain text, never as something that can be clicked. */
export function LinkParts({ parts }: { parts: Part[] }) {
  // An empty line keeps the design's spacing when there is no link to show.
  return (
    <div
      role={parts.length ? "group" : undefined}
      aria-label={parts.length ? "The link, taken apart" : undefined}
      className="mb-5 font-mono text-[clamp(17px,1.7vw,21px)] leading-[1.9] wrap-anywhere"
    >
      {parts.map((part, index) => (
        <span key={index} className={STYLES[part.kind]}>
          {part.text}
        </span>
      ))}
    </div>
  );
}
