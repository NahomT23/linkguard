import { SeaTag } from "./sea-tag";

export function CalmScene({ address }: { address: string }) {
  return (
    <>
      <svg
        role="img"
        aria-label="Calm water with three small fish and no bait."
        viewBox="0 0 640 470"
        className="absolute inset-0 size-full"
      >
        <g className="fill-shoal">
          <path d="M150 150C186 112 246 112 286 150L324 122V178L286 150C246 188 186 188 150 150Z" />
          <path d="M392 92C418 66 460 66 488 92L516 72V112L488 92C460 118 418 118 392 92Z" />
          <path d="M420 380C450 350 498 350 530 380L562 358V402L530 380C498 410 450 410 420 380Z" />
        </g>
        <g className="fill-ink">
          <circle cx="182" cy="144" r="6" />
          <circle cx="414" cy="88" r="4.5" />
          <circle cx="446" cy="375" r="5" />
        </g>
        <g fill="none" className="stroke-shoal" strokeWidth="4">
          <circle cx="112" cy="116" r="10" />
          <circle cx="92" cy="78" r="6" />
          <circle cx="370" cy="54" r="7" />
        </g>
        <path d="M62 470C72 420 40 392 62 344M104 470C96 430 124 408 108 372M590 470C578 436 604 410 588 366" fill="none" className="stroke-weed" strokeWidth="13" strokeLinecap="round" />
      </svg>
      <SeaTag
        note="Where it goes"
        address={address}
        className="top-1/2 right-[18%] left-[18%] bg-white px-3.5 pt-[7px] pb-[9px]"
        addressClassName="text-[clamp(14px,3.8cqw,23px)]"
      />
    </>
  );
}
