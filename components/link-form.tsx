import { useState, type RefObject } from "react";
import { EXAMPLES, type Example } from "@/lib/examples";
import { QrButton } from "./qr-button";

type Props = {
  inputRef: RefObject<HTMLTextAreaElement | null>;
  startLink: string;
  active?: Example;
  onCheck: (link: string) => void;
};

export function LinkForm({ inputRef, startLink, active, onCheck }: Props) {
  const [qrFailed, setQrFailed] = useState(false);

  function check(text: string) {
    setQrFailed(false);
    onCheck(text);
  }

  function fillAndCheck(text: string) {
    if (inputRef.current) inputRef.current.value = text;
    check(text);
  }

  return (
    <div className="max-w-[860px]">
      <label htmlFor="link" className="mb-2 block font-semibold">
        Paste a link or message
      </label>
      {/* One bar that never changes height, whatever is pasted into it. */}
      <form
        className="flex h-16 items-center gap-1 rounded-full border-3 border-sky-title bg-field p-1.5 has-[textarea:focus-visible]:shadow-[0_0_0_3px_#fff,0_0_0_7px_var(--color-ink)]"
        onSubmit={(event) => {
          event.preventDefault();
          // On a phone, the keyboard would stay open and cover the result.
          if (matchMedia("(pointer: coarse)").matches) inputRef.current?.blur();
          check(inputRef.current?.value ?? "");
        }}
      >
        {/* No `name`: if the form is ever submitted before the page's script
            loads, the browser leaves the link out of the request. */}
        <textarea
          ref={inputRef}
          id="link"
          rows={1}
          wrap="off"
          inputMode="url"
          enterKeyHint="go"
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          defaultValue={startLink}
          // Show the start of a long link again, as an ordinary input does.
          onBlur={(event) => event.currentTarget.scrollTo(0, 0)}
          onKeyDown={(event) => {
            // Shift and Enter still starts a new line.
            if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
            event.preventDefault();
            event.currentTarget.form?.requestSubmit();
          }}
          className="h-7 min-w-0 flex-1 resize-none overflow-x-auto overflow-y-hidden pl-3.5 font-mono text-[16px] leading-7 whitespace-pre text-sky-ink shadow-none! outline-none! [scrollbar-width:none] sm:pl-4.5 sm:text-[17px]"
        />
        <QrButton onRead={fillAndCheck} onProblem={() => setQrFailed(true)} />
        <button
          type="submit"
          className="h-full flex-none rounded-full bg-action px-5 text-[17px] font-bold text-action-ink transition-transform active:scale-95 sm:px-8"
        >
          Check
        </button>
      </form>
      <p role="alert" className="mt-2 font-semibold empty:hidden">
        {qrFailed && "We couldn’t read a QR code in that picture. Try a closer, sharper one."}
      </p>
      <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1">
        <div
          role="group"
          aria-label="Examples to try"
          className="-mx-gutter flex gap-1 overflow-x-auto px-gutter py-1 [scrollbar-width:none] sm:mx-0 sm:gap-1.5 sm:px-0"
        >
          {EXAMPLES.map((example) => (
            <button
              key={example.link}
              type="button"
              aria-pressed={example === active}
              onClick={() => fillAndCheck(example.link)}
              className="min-h-9 flex-none rounded-[18px] border-2 border-sky-title px-[7px] text-[15px] font-semibold transition-transform active:scale-95 aria-pressed:bg-action aria-pressed:text-action-ink sm:px-3.5"
            >
              {example.label}
            </button>
          ))}
        </div>
        <p className="text-[15px]">Checked on your device. We never see it.</p>
      </div>
    </div>
  );
}
