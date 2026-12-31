import { Bubbles } from "./bubbles";
import { SeaTag } from "./sea-tag";

type Props = { address: string; bait?: string; note?: string };

/** The bait hangs on the lure and the real address is on the fish. */
export function FishScene({ address, bait, note = "Where it really goes" }: Props) {
  return (
    <div className="absolute inset-0 animate-arrive">
      <div className="absolute inset-0 animate-drift">
        <svg
          role="img"
          aria-label={
            bait
              ? "An anglerfish. Its glowing lure is the bait, and its body is the real address."
              : "An anglerfish with a glowing lure. Its body is the real address."
          }
          viewBox="0 0 640 470"
          className="absolute inset-0 size-full overflow-visible"
        >
          <Bubbles
            bubbles={[
              { x: 168, y: 330, r: 9, delay: 0.9 },
              { x: 146, y: 352, r: 5, delay: 1.7 },
              { x: 186, y: 392, r: 7, delay: 2.6 },
            ]}
          />
          <g className="origin-[286px_120px] animate-lure">
            <circle cx="112" cy="104" r="104" className="origin-[112px_104px] animate-glow fill-bait" opacity=".13" />
            <circle cx="112" cy="104" r="66" className="origin-[112px_104px] animate-glow fill-bait" opacity=".2" />
            {/* The flash when the bait is caught. */}
            <circle cx="112" cy="104" r="104" fill="none" strokeWidth="8" opacity="0" className="origin-[112px_104px] animate-catch stroke-bait" />
          </g>
          <path d="M556 262C604 214 640 196 676 188C654 236 654 300 684 356C632 350 594 324 554 298Z" className="origin-[560px_280px] animate-tail fill-coral-fin" />
          <path d="M356 118C396 62 462 50 516 74C500 98 498 124 508 154Z" className="origin-[430px_140px] animate-fin fill-coral-fin" />
          <path d="M176 236C196 150 284 98 384 102C498 106 582 184 584 276C586 372 496 438 378 438C300 438 236 414 200 372C240 372 282 356 304 330C262 306 214 276 176 236Z" className="fill-coral" />
          <path d="M200 372C240 372 282 356 304 330C330 346 372 352 404 346C470 336 548 312 584 270C590 370 496 438 378 438C300 438 236 414 200 372Z" className="fill-coral-shade" />
          <path d="M176 236C214 276 262 306 304 330C282 356 240 372 200 372C166 342 158 284 176 236Z" className="fill-maw" />
          <path d="M181 243L190 292L207 268ZM214 273L221 318L240 292ZM248 297L254 334L272 312ZM196 368L202 326L219 364ZM226 368L236 332L250 360ZM256 358L268 328L279 346Z" className="fill-white" />
          <path d="M452 388C478 408 486 436 474 462C440 456 416 434 408 406Z" className="origin-[430px_396px] animate-fin fill-coral-fin" />
          <g className="origin-[286px_120px] animate-lure">
            <path d="M286 120C262 40 186 14 118 74" fill="none" className="stroke-coral-fin" strokeWidth="11" strokeLinecap="round" />
            <circle cx="112" cy="104" r="33" className="fill-bait" />
            <circle cx="102" cy="94" r="10" className="fill-white" />
          </g>
          <g className="origin-[278px_192px] animate-blink">
            <circle cx="278" cy="192" r="35" className="fill-white" />
            <circle cx="267" cy="196" r="16" className="animate-look fill-ink" />
          </g>
          <path d="M238 164C262 146 296 148 318 172" fill="none" className="stroke-maw" strokeWidth="10" strokeLinecap="round" />
        </svg>
        {bait && (
          <SeaTag
            note="The bait"
            address={bait}
            className="top-[33%] left-0 box-content max-w-[46%] animate-sway bg-bait px-3 pt-[5px] pb-[7px]"
            addressClassName="text-[clamp(14px,3.3cqw,20px)]"
          />
        )}
        <SeaTag
          note={note}
          address={address}
          className="top-1/2 right-[2%] left-[46%] animate-stamp bg-white px-[11px] pt-[7px] pb-[9px]"
          addressClassName="text-[clamp(14px,3.6cqw,22px)]"
        />
      </div>
    </div>
  );
}
