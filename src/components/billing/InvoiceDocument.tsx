import type { CSSProperties } from "react";
import type { CustomerDetails, InvoiceLine, InvoiceMeta, InvoiceTotals } from "@/types/invoice";
import { billAmountInWords, fixed2, formatDateDMY } from "@/lib/format";
import { BILL_COLUMNS, billLineAmount, chunkLines, hsnCode, mfgCode, packLabel, SELLER } from "@/lib/invoice";
import { cn } from "@/lib/utils";

export type PaperStyle = "pink" | "plain";
export const PAPER_COLOR: Record<PaperStyle, string> = { pink: "#F7B3AE", plain: "#FFFFFF" };

/* Column template shared by the header row and every item row. Positions of the
   vertical rules are derived from the same widths so they always line up. */
const GRID: CSSProperties = { display: "grid", gridTemplateColumns: BILL_COLUMNS.map((c) => `${c.width}fr`).join(" ") };
const TOTAL_W = BILL_COLUMNS.reduce((a, c) => a + c.width, 0);
const RULES = BILL_COLUMNS.slice(0, -1).reduce<number[]>((acc, c) => [...acc, (acc.at(-1) ?? 0) + (c.width / TOTAL_W) * 100], []);
/** Totals box starts at the Rate column (Rate + Dis% + Amount) — as on the bill. */
const TOTALS_BOX = ((BILL_COLUMNS.at(-1)!.width + BILL_COLUMNS.at(-2)!.width + BILL_COLUMNS.at(-3)!.width) / TOTAL_W) * 100;

const ALIGN = { left: "text-left", right: "text-right", center: "text-center" } as const;

interface Props {
  meta: InvoiceMeta;
  customer: CustomerDetails;
  totals: InvoiceTotals;
  paper?: PaperStyle;
}

/**
 * Replica of the Merk Medical Agency printed bill (landscape, A-series proportions).
 * Rendered on screen as the preview and used as-is for printing.
 */
export function InvoiceDocument({ meta, customer, totals, paper = "pink" }: Props) {
  const pages = chunkLines(totals.lines);
  return (
    <div id="invoice" className="print-area mx-auto w-full max-w-[1123px] space-y-6 print:space-y-0" aria-label={`Bill ${meta.number}`}>
      {pages.map((lines, i) => (
        <BillSheet
          key={i}
          lines={lines}
          meta={meta}
          customer={customer}
          totals={totals}
          paper={paper}
          page={i + 1}
          pageCount={pages.length}
        />
      ))}
    </div>
  );
}

function BillSheet({
  lines,
  meta,
  customer,
  totals,
  paper,
  page,
  pageCount,
}: Props & { lines: InvoiceLine[]; page: number; pageCount: number; paper: PaperStyle }) {
  const last = page === pageCount;
  const prevBal = Number(customer.previousBalance);
  const closing = customer.previousBalance.trim() && Number.isFinite(prevBal) ? prevBal + totals.payable : null;

  return (
    <div className="bill-sheet @container overflow-hidden rounded-sm shadow-lift print:rounded-none print:shadow-none">
      <div
        className="relative flex aspect-[297/210] flex-col px-[2.6cqw] pt-[2.4cqw] pb-[1.4cqw] font-bill text-[1.3cqw] leading-[1.25] text-[#111]"
        style={{ backgroundColor: PAPER_COLOR[paper] }}
      >
        {/* ================= Outer frame ================= */}
        <div className="flex min-h-0 flex-1 flex-col rounded-[1.3cqw] border-[0.13cqw] border-[#222]">
          {/* ---------- Seller ---------- */}
          <div className="relative px-[1cqw] pt-[0.7cqw] pb-[0.5cqw]">
            <div className="absolute -top-[1.75cqw] right-[0.2cqw] text-right leading-[1.15]">
              <p className="text-[1.5cqw]">Original / Duplicate</p>
              <p className="mt-[0.2cqw] inline-block bg-black/25 px-[0.4cqw] text-[1.75cqw] font-bold">{SELLER.billType}</p>
            </div>
            <h1 className="font-bill text-[3.05cqw] leading-none font-bold tracking-[-0.01em] text-[#111]">{SELLER.name}</h1>
            <div className="mt-[0.5cqw] flex items-end justify-between gap-[1cqw]">
              <div className="text-[1.22cqw] leading-[1.65]">
                {SELLER.addressLines.map((l) => (
                  <p key={l}>{l}</p>
                ))}
              </div>
              <div className="pr-[1.6cqw] text-[1.42cqw] leading-[1.45] whitespace-nowrap">
                <p>
                  GST No. {SELLER.gstNo} PAN No. {SELLER.pan}
                </p>
                <p>Mo.: {SELLER.mobiles}</p>
              </div>
            </div>
          </div>

          {/* ---------- Party / tax ids / memo ---------- */}
          <div className="grid grid-cols-[48.6fr_22.4fr_29fr] border-t-[0.13cqw] border-[#222]">
            <div className="relative min-h-[7.4cqw] px-[0.6cqw] pt-[0.3cqw] pb-[0.4cqw]">
              <p className="leading-tight">
                <span className="text-[1.25cqw]">M/s. </span>
                <span className="text-[1.5cqw] font-bold uppercase">{customer.shopName || " "}</span>
              </p>
              <p className="mt-[0.15cqw] ml-[3.4cqw] text-[1.25cqw] leading-[1.45] whitespace-pre-line uppercase">
                {customer.address}
              </p>
              {customer.ownerName && <p className="ml-[3.4cqw] text-[1.2cqw] uppercase">{customer.ownerName}</p>}
              <p className="absolute bottom-[0.35cqw] left-[24cqw] text-[1.25cqw]">Ph.: {customer.phone || "/"}</p>
            </div>
            <div className="rounded-t-[0.9cqw] border-x-[0.13cqw] border-[#222] px-[0.6cqw] pt-[0.3cqw] text-[1.3cqw] leading-[1.42]">
              <p>GST No.: {customer.gstin.toUpperCase()}</p>
              <p>PAN No.: {customer.pan.toUpperCase()}</p>
              <p>Drug Lic No.: {customer.drugLicence}</p>
              <p>Drug Lic No.: {customer.drugLicence2}</p>
            </div>
            <div className="ml-[0.5cqw] rounded-t-[0.9cqw] border-l-[0.13cqw] border-[#222] pt-[0.25cqw]">
              <p className="mx-auto w-fit bg-black/25 px-[0.5cqw] text-[1.6cqw] font-bold">{SELLER.memoType}</p>
              <dl className="mx-auto mt-[0.3cqw] grid w-fit grid-cols-[auto_auto] gap-x-[0.5cqw] text-[1.48cqw] leading-[1.35] font-semibold">
                <dt className="text-right">Invoice No. :</dt>
                <dd>{meta.number}</dd>
                <dt className="text-right">Invoice Date :</dt>
                <dd>{formatDateDMY(meta.createdAt)}</dd>
                <dt className="text-right">Due Date :</dt>
                <dd>{formatDateDMY(meta.createdAt)}</dd>
              </dl>
            </div>
          </div>

          {/* ---------- Item table ---------- */}
          <div style={GRID} className="border-y-[0.13cqw] border-[#222] text-[1.42cqw] font-semibold">
            {BILL_COLUMNS.map((c, i) => (
              <div
                key={c.key}
                className={cn(
                  "px-[0.3cqw] py-[0.2cqw] whitespace-nowrap",
                  i < BILL_COLUMNS.length - 1 && "border-r-[0.13cqw] border-[#222]",
                  c.key === "sr" || c.key === "mfg" ? "text-left" : "text-center",
                )}
              >
                {c.label}
              </div>
            ))}
          </div>
          <div className="relative min-h-0 flex-1">
            {RULES.map((left) => (
              <span key={left} className="absolute inset-y-0 w-[0.13cqw] bg-[#222]" style={{ left: `${left}%` }} aria-hidden="true" />
            ))}
            <div className="relative pt-[0.15cqw]">
              {lines.map((l) => (
                <BillRow key={l.medicine.id} line={l} />
              ))}
            </div>
          </div>

          {/* ---------- Footer ---------- */}
          <div className="border-t-[0.13cqw] border-[#222]" style={{ display: "grid", gridTemplateColumns: `${100 - TOTALS_BOX}% ${TOTALS_BOX}%` }}>
            {/* left: words + terms */}
            <div className="flex flex-col">
              <div className="flex items-end justify-between border-b-[0.13cqw] border-[#222] px-[0.6cqw] py-[0.15cqw]">
                <p className="text-[1.38cqw]">
                  <span className="font-semibold">Rs.: </span>
                  {last ? billAmountInWords(totals.payable) : `Continued on page ${page + 1}…`}
                </p>
                <p className="text-[1.3cqw] whitespace-nowrap">
                  {last && <span className="mr-[0.3cqw]">{totals.totalQty}</span>}E.& O.E.
                </p>
              </div>
              <div className="grid flex-1 grid-cols-[42fr_58fr] px-[0.6cqw] pt-[0.3cqw] pb-[0.3cqw] text-[1.18cqw] leading-[1.6]">
                <div>
                  {SELLER.terms.map((t) => (
                    <p key={t}>{t}</p>
                  ))}
                </div>
                <div className="text-center">
                  <p className="min-h-[1.6em] text-[1.6cqw] leading-[1.3] font-semibold">
                    {last && closing !== null && <>Party Closing Balance :&nbsp; {fixed2(closing)}</>}
                  </p>
                  <p className="text-[1.3cqw]">Drug Lic No.: {SELLER.drugLicence}</p>
                </div>
              </div>
            </div>
            {/* right: totals box */}
            <div className="border-l-[0.13cqw] border-[#222] px-[0.4cqw] pt-[0.1cqw] text-[1.55cqw] leading-[1.38]">
              <TotalRow label="Total :" value={last ? fixed2(totals.subtotal) : ""} strong />
              <TotalRow label="Discount :" value={last && totals.totalDiscount > 0 ? fixed2(totals.totalDiscount) : ""} />
              <TotalRow label="GST :" value={last ? fixed2(totals.totalTax) : ""} />
              <TotalRow label="Round Off" value={last ? fixed2(totals.roundOff) : ""} />
            </div>
          </div>

          {/* ---------- Jurisdiction / signature / net total ---------- */}
          <div className="border-t-[0.13cqw] border-[#222]" style={{ display: "grid", gridTemplateColumns: `${100 - TOTALS_BOX}% ${TOTALS_BOX}%` }}>
            <div className="flex items-center justify-between px-[1cqw] py-[0.35cqw]">
              <p className="font-serif text-[1.38cqw] font-semibold italic">Subject To {SELLER.jurisdiction} jurisdiction</p>
              <p className="pr-[0.4cqw] text-[1.55cqw] font-semibold">For, {SELLER.name}</p>
            </div>
            <div className="flex items-center justify-between border-l-[0.13cqw] border-[#222] px-[0.4cqw] text-[1.6cqw] font-bold">
              <span>Net Total :</span>
              <span>{last ? fixed2(totals.payable) : ""}</span>
            </div>
          </div>
        </div>
        {pageCount > 1 && (
          <p className="absolute right-[2.8cqw] bottom-[0.2cqw] text-[1cqw]">
            Page {page} of {pageCount}
          </p>
        )}
      </div>
    </div>
  );
}

function BillRow({ line: l }: { line: InvoiceLine }) {
  const m = l.medicine;
  const cells: Record<(typeof BILL_COLUMNS)[number]["key"], string> = {
    sr: String(l.srNo),
    mfg: mfgCode(m.manufacturer),
    desc: m.name.toUpperCase(),
    hsn: hsnCode(m),
    pack: packLabel(m),
    batch: m.batch,
    mrp: fixed2(l.mrp),
    exp: m.expiry,
    qty: String(l.qty),
    free: "",
    rate: fixed2(l.rate),
    dis: l.discountPct ? fixed2(l.discountPct) : "",
    amount: fixed2(billLineAmount(l)),
  };
  return (
    <div style={GRID} className="text-[1.32cqw] leading-[1.86cqw]">
      {BILL_COLUMNS.map((c) => (
        <div
          key={c.key}
          className={cn("overflow-hidden px-[0.35cqw] whitespace-nowrap", ALIGN[c.align], c.key === "desc" && "pl-[0.7cqw]")}
        >
          {cells[c.key]}
        </div>
      ))}
    </div>
  );
}

function TotalRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between">
      <span>{label}</span>
      <span className={strong ? "font-semibold" : undefined}>{value}</span>
    </div>
  );
}
