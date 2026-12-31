import { Bubbles } from "./bubbles";
import { SeaTag } from "./sea-tag";

const FISH = [
  { body: "M150 150C186 112 246 112 286 150L324 122V178L286 150C246 188 186 188 150 150Z", eye: [182, 144, 6], delay: 0 },
  { body: "M392 92C418 66 460 66 488 92L516 72V112L488 92C460 118 418 118 392 92Z", eye: [414, 88, 4.5], delay: 0.9 },
  { body: "M420 380C450 350 498 350 530 380L562 358V402L530 380C498 410 450 410 420 380Z", eye: [446, 375, 5], delay: 1.8 },
];

export function CalmScene({ address }: { address: string }) {
  return (
    <>
      <svg
        role="img"
        aria-label="Calm water with three small fish and no bait."
        viewBox="0 0 640 470"
        className="absolute inset-0 size-full"
      >
        {FISH.map(({ body, eye: [cx, cy, r], delay }) => (
          <g key={body} className="animate-arrive" style={{ animationDelay: `${delay / 4}s` }}>
            <g className="animate-swim" style={{ animationDelay: `${-delay}s` }}>
              <path d={body} className="fill-shoal" />
              <circle cx={cx} cy={cy} r={r} className="fill-ink" />
            </g>
          </g>
        ))}
        <Bubbles
          bubbles={[
            { x: 112, y: 116, r: 10, delay: 0 },
            { x: 92, y: 78, r: 6, delay: 1.1 },
            { x: 370, y: 54, r: 7, delay: 2.2 },
            { x: 560, y: 330, r: 8, delay: 1.6 },
          ]}
        />
        <g fill="none" className="stroke-weed" strokeWidth="13" strokeLinecap="round">
          <path d="M62 470C72 420 40 392 62 344" className="origin-[62px_470px] animate-weed" />
          <path d="M104 470C96 430 124 408 108 372" className="origin-[104px_470px] animate-weed [animation-delay:-1.4s]" />
          <path d="M590 470C578 436 604 410 588 366" className="origin-[590px_470px] animate-weed [animation-delay:-0.7s]" />
        </g>
      </svg>
      <SeaTag
        note="Where it goes"
        address={address}
        className="top-1/2 right-[18%] left-[18%] animate-stamp bg-white px-3.5 pt-[7px] pb-[9px]"
        addressClassName="text-[clamp(14px,3.8cqw,23px)]"
      />
    </>
  );
}
