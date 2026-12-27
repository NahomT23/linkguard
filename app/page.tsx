import { AlreadyClicked } from "@/components/already-clicked";
import { Checker } from "@/components/checker";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Limits } from "@/components/limits";
import { runCheck } from "@/lib/outcome";
import { EXAMPLES } from "@/lib/examples";

export default async function Home() {
  // The page opens on the first example, already checked when the site is built.
  const start = await runCheck(EXAMPLES[0].link);

  return (
    <div
      id="top"
      className="overflow-x-clip bg-deep font-sans text-[17px] leading-normal text-ink"
    >
      <Header />
      <main>
        <Checker startLink={EXAMPLES[0].link} startOutcomes={start} />
        <AlreadyClicked />
        <Limits />
      </main>
      <Footer />
    </div>
  );
}
