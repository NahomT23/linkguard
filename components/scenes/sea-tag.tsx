import { shortenAddress } from "@/lib/link-text";

type Props = { note: string; address: string; className: string; addressClassName: string };

/** The label that carries an address in each sea scene. */
export function SeaTag({ note, address, className, addressClassName }: Props) {
  return (
    <div className={`absolute rounded-xl leading-[1.2] text-ink ${className}`}>
      <div className="text-sm leading-[1.2]">{note}</div>
      <div className={`font-mono leading-[normal] font-bold wrap-anywhere ${addressClassName}`}>
        {shortenAddress(address)}
      </div>
    </div>
  );
}
