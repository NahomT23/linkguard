const STEPS = [
  {
    happened: "I only opened it",
    todo: "Close the page. Don’t open anything it downloaded.",
  },
  {
    happened: "I typed a password",
    todo: "Change it on the real site, and anywhere else you use it. Then turn on two-step sign-in.",
  },
  {
    happened: "I gave my card details",
    todo: "Call your bank now, using the number on the back of your card.",
  },
  {
    happened: "I installed something",
    todo: "Go offline and run a security scan. Change your passwords from another device.",
  },
];

export function AlreadyClicked() {
  return (
    <section
      id="clicked"
      aria-labelledby="clicked-title"
      className="bg-alarm px-gutter text-alarm-ink py-[clamp(36px,5vw,72px)]"
    >
      <div className="mx-auto max-w-page">
        <h2 id="clicked-title" className="mb-[clamp(18px,2.4vw,32px)] font-display text-heading text-alarm-title">
          Already clicked it? What happened next?
        </h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,250px),1fr))] gap-x-[clamp(24px,3vw,44px)] gap-y-6">
          {STEPS.map(({ happened, todo }) => (
            <div key={happened} className="border-t-3 border-alarm-title pt-3">
              <h3 className="mb-1.5 text-[21px] leading-tight font-bold">{happened}</h3>
              <p>{todo}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
