const BARS = [
  { name: "Phishing links flagged, phishunt list", value: "81%", color: "bg-bait" },
  { name: "Phishing links flagged, OpenPhish list", value: "37%", color: "bg-bait" },
  { name: "Popular sites flagged by mistake", value: "1.3%", color: "bg-coral" },
];

export function Limits() {
  return (
    <section
      id="limits"
      aria-labelledby="limits-title"
      className="bg-abyss px-gutter py-[clamp(36px,5vw,72px)] text-white"
    >
      <div className="mx-auto flex max-w-page flex-wrap gap-x-[clamp(28px,5vw,72px)] gap-y-7">
        <div className="min-w-0 flex-[1_1_320px]">
          <h2 id="limits-title" className="mb-3.5 font-display text-heading">
            Some still get away
          </h2>
          <p className="max-w-[32em]">
            We only read the address, so we can’t spot a real website that was hacked, or a
            brand-new name that copies nobody. That’s why we never call a link safe.
          </p>
        </div>
        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-[18px]">
          {BARS.map(({ name, value, color }) => (
            <div key={name}>
              <div className="flex items-baseline justify-between gap-4">
                <span>{name}</span>
                <span className="font-display text-[30px] leading-[1.1]">{value}</span>
              </div>
              <div className="mt-1.5 h-3.5 overflow-hidden rounded-[7px] bg-lagoon">
                <div className={`h-full rounded-[7px] ${color}`} style={{ width: value }} />
              </div>
            </div>
          ))}
          <p className="text-[15px] text-foam">
            Tested with phishlint on 22 December 2026: 387, 150 and 15,034 links.
          </p>
        </div>
      </div>
    </section>
  );
}
