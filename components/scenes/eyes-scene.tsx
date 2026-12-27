import { Bubbles } from "./bubbles";
import { SeaTag } from "./sea-tag";

type Props = { address: string; note: string };

export function EyesScene({ address, note }: Props) {
  return (
    <div className="absolute inset-0 animate-emerge">
      <svg
        role="img"
        aria-label="Two eyes watching from dark water. Something is hidden."
        viewBox="0 0 640 470"
        className="absolute inset-0 size-full"
      >
        <path d="M96 262C130 140 250 82 382 98C512 114 588 200 580 290C572 384 470 430 340 424C206 418 90 366 96 262Z" className="fill-abyss" />
        <path d="M566 262C600 226 618 214 636 208V344C608 336 584 322 560 304Z" className="fill-abyss" />
        <Bubbles
          bubbles={[
            { x: 118, y: 190, r: 8, delay: 0.6 },
            { x: 540, y: 170, r: 10, delay: 1.5 },
            { x: 96, y: 150, r: 5, delay: 2.4 },
          ]}
        />
        <g className="origin-[293px_206px] animate-blink">
          <g className="fill-white">
            <circle cx="230" cy="210" r="37" />
            <circle cx="356" cy="202" r="37" />
          </g>
          <g className="animate-peek fill-ink">
            <circle cx="225" cy="214" r="16" />
            <circle cx="351" cy="206" r="16" />
          </g>
        </g>
        <path d="M190 176C210 160 238 158 260 170M320 164C344 150 374 152 394 170" fill="none" className="animate-brow stroke-bait" strokeWidth="9" strokeLinecap="round" />
      </svg>
      <SeaTag
        note={note}
        address={address}
        className="top-[62%] right-[18%] left-1/4 animate-stamp bg-white px-3.5 pt-[7px] pb-[9px]"
        addressClassName="text-[clamp(14px,3.6cqw,22px)]"
      />
    </div>
  );
}
