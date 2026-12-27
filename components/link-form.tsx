import type { RefObject } from "react";
import { EXAMPLES, type Example } from "@/lib/examples";
import { QrButton } from "./qr-button";

type Props = {
  inputRef: RefObject<HTMLTextAreaElement | null>;
  startLink: string;
  active?: Example;
  onCheck: (link: string) => void;
};

export function LinkForm({ inputRef, startLink, active, onCheck }: Props) {
  function fillAndCheck(text: string) {
    if (inputRef.current) inputRef.current.value = text;
    onCheck(text);
  }

  return (
    <>
      <form
        className="flex max-w-[860px] flex-wrap items-start gap-2.5"
        onSubmit={(event) => {
          event.preventDefault();
          onCheck(inputRef.current?.value ?? "");
        }}
      >
        <label htmlFor="link" className="flex-[1_0_100%] font-semibold">
          Paste a link or message you’re not sure about
        </label>
        {/* No `name`: if the form is ever submitted before the page's script
            loads, the browser leaves the link out of the request. */}
        <textarea
          ref={inputRef}
          id="link"
          rows={1}
          inputMode="url"
          enterKeyHint="go"
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          defaultValue={startLink}
          onKeyDown={(event) => {
            // Shift and Enter still starts a new line.
            if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
            event.preventDefault();
            event.currentTarget.form?.requestSubmit();
          }}
          className="field-sizing-content max-h-[202px] min-h-[62px] min-w-0 flex-[999_1_260px] resize-none rounded-[31px] border-3 border-ink bg-white px-5 py-3.5 font-mono text-[17px] leading-7 wrap-anywhere text-ink"
        />
        <button
          type="submit"
          className="h-[62px] flex-[1_0_150px] rounded-[31px] bg-ink px-[30px] text-[18px] font-bold text-white"
        >
          Check link
        </button>
      </form>
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2.5">
        <p>Checked on this device. We never open the link or see it.</p>
        <QrButton onRead={fillAndCheck} />
      </div>
      <p id="examples" className="mt-4 mb-1.5 font-semibold">
        Or try one of these
      </p>
      <div
        role="group"
        aria-labelledby="examples"
        className="-mx-gutter flex gap-2 overflow-x-auto px-gutter pt-1 pb-2 [scrollbar-width:none]"
      >
        {EXAMPLES.map((example) => (
          <button
            key={example.link}
            type="button"
            aria-pressed={example === active}
            onClick={() => fillAndCheck(example.link)}
            className="min-h-11 flex-none rounded-[22px] border-2 border-ink px-[17px] font-semibold aria-pressed:bg-ink aria-pressed:text-white"
          >
            {example.label}
          </button>
        ))}
      </div>
    </>
  );
}
