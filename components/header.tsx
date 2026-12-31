export function Header() {
  return (
    <header className="bg-sky px-gutter text-sky-ink">
      <div className="mx-auto flex max-w-page flex-wrap items-center justify-between gap-x-4 gap-y-1 py-1 sm:py-3">
        <a href="#top" className="flex min-h-11 items-center font-display text-[22px] text-sky-title sm:text-[25px] no-underline">
          LinkGuard
        </a>
        <nav aria-label="Main" className="flex gap-[22px] font-semibold">
          <a href="#clicked" className="flex min-h-11 items-center">
            Clicked one?
          </a>
          <a href="#limits" className="flex min-h-11 items-center">
            Limits
          </a>
        </nav>
      </div>
    </header>
  );
}
