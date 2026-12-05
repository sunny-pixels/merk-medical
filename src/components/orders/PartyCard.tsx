import type { CustomerDetails } from "@/types/invoice";

/** Read-only party (shop) details as they'll appear on the bill. */
export function PartyCard({ c, compact = false }: { c: CustomerDetails; compact?: boolean }) {
  const rows: [string, string][] = [
    ["Phone", c.phone],
    ["GSTIN", c.gstin],
    ["PAN", c.pan],
    ["Drug Lic. 20B", c.drugLicence],
    ["Drug Lic. 21B", c.drugLicence2],
  ];
  return (
    <div className="text-sm">
      <p className="font-heading text-base font-bold text-navy">{c.shopName}</p>
      {c.ownerName && <p className="text-xs text-subtle">{c.ownerName}</p>}
      <p className="mt-1.5 text-[13px] leading-relaxed whitespace-pre-line text-ink">{c.address}</p>
      {!compact && (
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-xs">
          {rows.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-subtle">{k}</dt>
              <dd className="num text-ink">{v || <span className="text-subtle/70 italic">—</span>}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
