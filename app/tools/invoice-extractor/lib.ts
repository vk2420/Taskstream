export type LineItem = { description: string; qty: number; unitPrice: number; amount: number };
export type Invoice = {
  vendor: string;
  invoiceNo: string;
  date: string;
  dueDate: string;
  currency: string;
  subtotal: number | null;
  tax: number | null;
  total: number | null;
  lineItems: LineItem[];
  raw: string;
};

const num = (s: string) => Number(s.replace(/[,\s]/g, "")) || 0;

function detectCurrency(t: string): string {
  if (/\bAED\b|د\.إ/i.test(t)) return "AED";
  if (/\bSAR\b/i.test(t)) return "SAR";
  if (/\bUSD\b|\$/.test(t)) return "USD";
  if (/\bEUR\b|€/.test(t)) return "EUR";
  if (/\bGBP\b|£/.test(t)) return "GBP";
  if (/\bINR\b|₹/.test(t)) return "INR";
  return "—";
}

function firstMatch(t: string, re: RegExp): string {
  const m = t.match(re);
  return m ? (m[1] ?? "").trim() : "";
}

function amountFor(t: string, labels: string[]): number | null {
  for (const label of labels) {
    // skip an optional percentage right after the label (e.g. "VAT 5%: ..."),
    // then an optional separator/currency, then capture the amount.
    const re = new RegExp(
      `${label}\\s*(?:\\d{1,3}(?:\\.\\d+)?\\s*%)?[^\\n\\d]*?[:\\-]?\\s*(?:AED|USD|SAR|EUR|GBP|INR|\\$|€|£|₹)?\\s*([\\d,]+(?:\\.\\d{1,2})?)`,
      "i"
    );
    const m = t.match(re);
    if (m) return num(m[1]);
  }
  return null;
}

function parseLineItems(t: string): LineItem[] {
  const items: LineItem[] = [];
  const lines = t.split(/\n/);
  // desc ... qty unitPrice amount  (last three numbers on the line)
  const re = /^(.*?\D)\s+(\d+(?:\.\d+)?)\s+([\d,]+\.\d{2})\s+([\d,]+\.\d{2})\s*$/;
  for (const line of lines) {
    const m = line.trim().match(re);
    if (m) {
      const desc = m[1].trim();
      if (/sub\s*total|total|vat|tax|balance/i.test(desc)) continue;
      items.push({ description: desc, qty: num(m[2]), unitPrice: num(m[3]), amount: num(m[4]) });
    }
  }
  return items;
}

export function parseInvoice(raw: string): Invoice {
  const t = raw.trim();
  const lines = t.split(/\n/).map((l) => l.trim()).filter(Boolean);

  let invoiceNo = firstMatch(t, /invoice\s*(?:no\.?|number|num|id|#)?\s*[:#]\s*([A-Za-z0-9][A-Za-z0-9\-\/]{2,})/i);
  if (/^(number|no|id|invoice)$/i.test(invoiceNo)) invoiceNo = "";

  const dateRe = /(\d{1,2}[\/\-.][A-Za-z0-9]{2,9}[\/\-.]\d{2,4}|\d{4}-\d{2}-\d{2}|\d{1,2}\s+[A-Za-z]{3,9},?\s+\d{2,4}|[A-Za-z]{3,9}\s+\d{1,2},?\s+\d{4})/;
  const date = firstMatch(t, new RegExp(`(?:invoice\\s*date|date\\s*of\\s*issue|dated|date)\\s*[:#]?\\s*${dateRe.source}`, "i")) || firstMatch(t, dateRe);
  const dueDate = firstMatch(t, new RegExp(`(?:due\\s*date|payment\\s*due|due)\\s*[:#]?\\s*${dateRe.source}`, "i"));

  // vendor: first meaningful line that isn't the word "invoice"
  let vendor = "";
  for (const l of lines) {
    if (/^invoice$/i.test(l)) continue;
    if (/^(tax\s+)?invoice\b/i.test(l) && l.length < 20) continue;
    vendor = l.replace(/\s*[-|].*$/, "").slice(0, 60);
    break;
  }

  return {
    vendor: vendor || "Unknown vendor",
    invoiceNo: invoiceNo || "—",
    date: date || "—",
    dueDate: dueDate || "—",
    currency: detectCurrency(t),
    subtotal: amountFor(t, ["sub\\s*total", "subtotal", "net\\s*amount"]),
    tax: amountFor(t, ["vat", "tax", "gst"]),
    total: amountFor(t, ["grand\\s*total", "total\\s*due", "amount\\s*due", "balance\\s*due", "(?<!sub)total"]),
    lineItems: parseLineItems(t),
    raw,
  };
}

export function splitInvoices(text: string): string[] {
  // split on explicit delimiters or repeated "INVOICE" headers
  const byDelim = text.split(/\n-{3,}\n|\n={3,}\n|\f/);
  if (byDelim.length > 1) return byDelim.map((s) => s.trim()).filter(Boolean);
  return [text];
}

export function toCsv(invs: Invoice[]): string {
  const header = ["Vendor", "Invoice No", "Date", "Due Date", "Currency", "Subtotal", "VAT/Tax", "Total"];
  const rows = invs.map((i) =>
    [i.vendor, i.invoiceNo, i.date, i.dueDate, i.currency, i.subtotal ?? "", i.tax ?? "", i.total ?? ""]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")
  );
  return [header.join(","), ...rows].join("\n");
}

export const SAMPLE = `Gulf Tech Trading LLC
Tax Invoice
Invoice No: INV-2026-0417
Invoice Date: 12/03/2026
Due Date: 26/03/2026
Bill To: Meridian Retail Group

Description               Qty   Unit Price   Amount
Wireless scanners          20        450.00     9000.00
Thermal label rolls        50         28.00     1400.00
On-site installation        1       1200.00     1200.00

Subtotal:            AED 11,600.00
VAT 5%:              AED    580.00
Total Due:           AED 12,180.00
---
Al Noor Facilities Services
INVOICE
Invoice #: ANF/8842
Date: 03 Feb 2026
Description               Qty   Unit Price   Amount
Monthly cleaning contract   1       6500.00     6500.00
Pest control                1        900.00      900.00
Subtotal:            AED  7,400.00
VAT 5%:              AED    370.00
Total:               AED  7,770.00
---
Skyline Logistics FZE
Tax Invoice
Invoice Number: SKY-99120
Invoice Date: 2026-01-28
Due Date: 2026-02-27
Description               Qty   Unit Price   Amount
Freight forwarding          3       2100.00     6300.00
Customs clearance           3        350.00     1050.00
Subtotal:            AED  7,350.00
VAT 5%:              AED    367.50
Grand Total:         AED  7,717.50`;
