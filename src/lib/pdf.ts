/**
 * Vector PDF replica of the Merk Medical Agency bill (A4 landscape).
 * Geometry mirrors components/billing/InvoiceDocument.tsx, which is laid out in
 * cqw units (1cqw = 1% of sheet width = 2.97 mm on A4 landscape).
 * Loaded on demand so it never weighs on the initial bundle.
 */
import { jsPDF } from "jspdf";
import type { CustomerDetails, InvoiceLine, InvoiceMeta, InvoiceTotals } from "@/types/invoice";
import { billAmountInWords, fixed2, formatDateDMY } from "./format";
import { BILL_COLUMNS, billLineAmount, chunkLines, hsnCode, mfgCode, packLabel, SELLER } from "./invoice";

type Paper = "pink" | "plain";
const PINK: [number, number, number] = [247, 179, 174];
const INK: [number, number, number] = [17, 17, 17];
const SHADE: [number, number, number] = [185, 134, 130]; // black/25% over pink
const SHADE_PLAIN: [number, number, number] = [191, 191, 191];

const W = 297;
const H = 210;
const U = W / 100; // mm per cqw
const pt = (cqw: number) => cqw * 7.4; // font size (pt) for a cqw size, tuned for Helvetica

export function buildInvoicePdf({
  meta,
  customer,
  totals,
  paper = "pink",
}: {
  meta: InvoiceMeta;
  customer: CustomerDetails;
  totals: InvoiceTotals;
  paper?: Paper;
}): jsPDF {
  const doc = new jsPDF({ unit: "mm", format: "a4", orientation: "landscape" });
  doc.setProperties({ title: `${SELLER.name} – ${meta.number}`, creator: SELLER.name });
  const pages = chunkLines(totals.lines);
  pages.forEach((lines, i) => {
    if (i > 0) doc.addPage("a4", "landscape");
    drawSheet(doc, { lines, meta, customer, totals, paper, page: i + 1, pageCount: pages.length });
  });
  return doc;
}

function drawSheet(
  doc: jsPDF,
  o: { lines: InvoiceLine[]; meta: InvoiceMeta; customer: CustomerDetails; totals: InvoiceTotals; paper: Paper; page: number; pageCount: number },
) {
  const { lines, meta, customer, totals, paper, page, pageCount } = o;
  const last = page === pageCount;
  const shade = paper === "pink" ? SHADE : SHADE_PLAIN;

  const font = (size: number, style: "normal" | "bold" | "bolditalic" = "normal", family = "helvetica") => {
    doc.setFont(family, style);
    doc.setFontSize(pt(size));
    doc.setTextColor(...INK);
  };
  const text = (s: string, x: number, y: number, align: "left" | "right" | "center" = "left") => doc.text(s, x, y, { align });
  const fit = (s: string, width: number) => {
    if (doc.getTextWidth(s) <= width) return s;
    let t = s;
    while (t.length > 1 && doc.getTextWidth(`${t}…`) > width) t = t.slice(0, -1);
    return `${t}…`;
  };
  const line = (x1: number, y1: number, x2: number, y2: number) => doc.line(x1, y1, x2, y2);

  if (paper === "pink") {
    doc.setFillColor(...PINK);
    doc.rect(0, 0, W, H, "F");
  }
  doc.setDrawColor(34, 34, 34);
  doc.setLineWidth(0.38);

  // ---------- frame ----------
  const x0 = 2.6 * U;
  const x1 = W - 2.6 * U;
  const y0 = 2.4 * U;
  const y1 = H - 1.4 * U;
  const FW = x1 - x0;
  doc.roundedRect(x0, y0, FW, y1 - y0, 1.3 * U, 1.3 * U, "S");

  // ---------- seller ----------
  font(1.5);
  text("Original / Duplicate", x1 - 0.6, y0 - 1.1, "right");
  font(1.75, "bold");
  const billW = doc.getTextWidth(SELLER.billType) + 2.4;
  doc.setFillColor(...shade);
  doc.rect(x1 - 0.6 - billW, y0 + 0.4, billW, 6.2, "F");
  text(SELLER.billType, x1 - 1.8, y0 + 5.1, "right");

  font(3.05, "bold");
  text(SELLER.name, x0 + 3, y0 + 9.6);
  font(1.22);
  SELLER.addressLines.forEach((l, i) => text(l, x0 + 3, y0 + 16.6 + i * 6));
  font(1.42);
  text(`GST No. ${SELLER.gstNo} PAN No. ${SELLER.pan}`, x0 + FW * 0.6, y0 + 16.6);
  text(`Mo.: ${SELLER.mobiles}`, x0 + FW * 0.6, y0 + 22.7);

  const yS = y0 + 26;
  line(x0, yS, x1, yS);

  // ---------- party / ids / memo ----------
  const yP = yS + 25.5;
  const c1 = x0 + FW * 0.486;
  const c2 = c1 + FW * 0.224;
  line(c1, yS, c1, yP);
  line(c2, yS, c2, yP);
  line(c2 + 1.5, yS, c2 + 1.5, yP);

  font(1.25);
  text("M/s.", x0 + 1.8, yS + 4.8);
  const msW = doc.getTextWidth("M/s. ");
  font(1.5, "bold");
  text(fit(customer.shopName.toUpperCase(), c1 - x0 - msW - 4), x0 + 1.8 + msW, yS + 4.8);
  font(1.25);
  const addr = [
    ...customer.address
      .toUpperCase()
      .split("\n")
      .flatMap((l) => doc.splitTextToSize(l, c1 - x0 - 14) as string[]),
    ...(customer.ownerName ? [customer.ownerName.toUpperCase()] : []),
  ].slice(0, 3);
  addr.forEach((l, i) => text(l, x0 + 1.8 + 10.1, yS + 10 + i * 5.2));
  text(`Ph.: ${customer.phone || "/"}`, x0 + 24 * U, yP - 1.8);

  font(1.3);
  [
    `GST No.: ${customer.gstin.toUpperCase()}`,
    `PAN No.: ${customer.pan.toUpperCase()}`,
    `Drug Lic No.: ${customer.drugLicence}`,
    `Drug Lic No.: ${customer.drugLicence2}`,
  ].forEach((l, i) => text(fit(l, c2 - c1 - 3.6), c1 + 1.8, yS + 5 + i * 5.5));

  const rx0 = c2 + 1.5;
  const rcx = (rx0 + x1) / 2;
  font(1.6, "bold");
  const memoW = doc.getTextWidth(SELLER.memoType) + 3;
  doc.setFillColor(...shade);
  doc.rect(rcx - memoW / 2, yS + 0.75, memoW, 5.9, "F");
  text(SELLER.memoType, rcx, yS + 5.3, "center");
  font(1.48, "bold");
  const date = formatDateDMY(meta.createdAt);
  [
    ["Invoice No. :", meta.number],
    ["Invoice Date :", date],
    ["Due Date :", date],
  ].forEach(([k, v], i) => {
    const y = yS + 12 + i * 5.9;
    text(k, rcx + 3, y, "right");
    text(v, rcx + 4.5, y);
  });

  // ---------- table header ----------
  const yH = yP + 6.5;
  line(x0, yP, x1, yP);
  line(x0, yH, x1, yH);
  const total = BILL_COLUMNS.reduce((a, c) => a + c.width, 0);
  const edges: number[] = [x0];
  BILL_COLUMNS.forEach((c) => edges.push(edges[edges.length - 1] + (c.width / total) * FW));

  font(1.42, "bold");
  BILL_COLUMNS.forEach((c, i) => {
    const left = c.key === "sr" || c.key === "mfg";
    text(c.label, left ? edges[i] + 1 : (edges[i] + edges[i + 1]) / 2, yP + 4.7, left ? "left" : "center");
  });

  // ---------- footer geometry ----------
  const yB = y1 - 8; // bottom (jurisdiction) row
  const yF = yB - 25.7; // footer top
  const totalsX = edges[BILL_COLUMNS.length - 3];

  // column rules from header top to footer
  edges.slice(1, -1).forEach((x) => line(x, yP, x, yF));

  // ---------- rows ----------
  font(1.32);
  lines.forEach((l, r) => {
    const m = l.medicine;
    const y = yH + 0.45 + r * 5.5 + 3.9;
    const cells: Record<string, string> = {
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
    BILL_COLUMNS.forEach((c, i) => {
      const a = edges[i];
      const b = edges[i + 1];
      const pad = c.key === "desc" ? 2.1 : 1;
      const room = b - a - pad - 1;
      // Shrink long values (up to 20%) before truncating, so codes like GLENMARK stay whole.
      const natural = doc.getTextWidth(cells[c.key]);
      if (natural > room) doc.setFontSize(pt(1.32) * Math.max(0.8, room / natural));
      const v = fit(cells[c.key], room);
      if (c.align === "right") text(v, b - 1, y, "right");
      else if (c.align === "center") text(v, (a + b) / 2, y, "center");
      else text(v, a + pad, y);
      doc.setFontSize(pt(1.32));
    });
  });

  // ---------- footer ----------
  line(x0, yF, x1, yF);
  line(totalsX, yF, totalsX, y1);
  line(x0, yF + 6, totalsX, yF + 6);

  font(1.38, "bold");
  text("Rs.:", x0 + 1.8, yF + 4.4);
  const rsW = doc.getTextWidth("Rs.: ");
  font(1.38);
  text(last ? billAmountInWords(totals.payable) : `Continued on page ${page + 1}...`, x0 + 1.8 + rsW, yF + 4.4);
  font(1.3);
  text(`${last ? `${totals.totalQty} ` : ""}E.& O.E.`, totalsX - 1.8, yF + 4.4, "right");

  font(1.18);
  SELLER.terms.forEach((t, i) => text(t, x0 + 1.8, yF + 11 + i * 5.6));
  const leftW = totalsX - x0 - 3.6;
  const midX = x0 + 1.8 + leftW * 0.42 + (leftW * 0.58) / 2;
  const prev = Number(customer.previousBalance);
  if (last && customer.previousBalance.trim() && Number.isFinite(prev)) {
    font(1.6, "bold");
    text(`Party Closing Balance :  ${fixed2(prev + totals.payable)}`, midX, yF + 12, "center");
  }
  font(1.3);
  text(`Drug Lic No.: ${SELLER.drugLicence}`, midX, yF + 18.4, "center");

  font(1.55);
  [
    ["Total :", last ? fixed2(totals.subtotal) : ""],
    ["Discount :", last && totals.totalDiscount > 0 ? fixed2(totals.totalDiscount) : ""],
    ["GST :", last ? fixed2(totals.totalTax) : ""],
    ["Round Off", last ? fixed2(totals.roundOff) : ""],
  ].forEach(([k, v], i) => {
    const y = yF + 4.9 + i * 6.35;
    doc.setFont("helvetica", i === 0 ? "bold" : "normal");
    text(k, totalsX + 1.2, y);
    text(v, x1 - 1.2, y, "right");
  });

  line(x0, yB, x1, yB);
  font(1.38, "bolditalic", "times");
  text(`Subject To ${SELLER.jurisdiction} jurisdiction`, x0 + 3, yB + 5.4);
  font(1.55, "bold");
  text(`For, ${SELLER.name}`, totalsX - 4.2, yB + 5.4, "right");
  font(1.6, "bold");
  text("Net Total :", totalsX + 1.2, yB + 5.5);
  text(last ? fixed2(totals.payable) : "", x1 - 1.2, yB + 5.5, "right");

  if (pageCount > 1) {
    font(1);
    text(`Page ${page} of ${pageCount}`, x1, H - 0.8, "right");
  }
}
