"use client";
import { useState } from "react";
import type { ChangeEvent } from "react";
import ToolShell from "@/components/ToolShell";
import { parseInvoice, splitInvoices, toCsv, SAMPLE, type Invoice } from "./lib";

declare global { interface Window { pdfjsLib?: any } }

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve();
    const s = document.createElement("script");
    s.src = src; s.onload = () => resolve(); s.onerror = () => reject(new Error("load failed"));
    document.head.appendChild(s);
  });
}

async function pdfToText(file: File): Promise<string> {
  await loadScript("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js");
  const pdfjs = window.pdfjsLib;
  pdfjs.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
  const buf = await file.arrayBuffer();
  const pdf = await pdfjs.getDocument({ data: buf }).promise;
  let out = "";
  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();
    // reconstruct rough lines by y position
    const items = content.items as any[];
    let lastY: number | null = null;
    for (const it of items) {
      const y = Math.round(it.transform[5]);
      if (lastY !== null && Math.abs(y - lastY) > 3) out += "\n";
      out += it.str + " ";
      lastY = y;
    }
    out += "\n\f";
  }
  return out;
}

async function aiExtract(text: string, key: string): Promise<Invoice[]> {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      temperature: 0,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: "Extract invoice data. Return JSON {\"invoices\":[{vendor,invoiceNo,date,dueDate,currency,subtotal,tax,total}]} with numbers as plain numbers or null." },
        { role: "user", content: text.slice(0, 12000) },
      ],
    }),
  });
  if (!res.ok) throw new Error(`OpenAI ${res.status}`);
  const data = await res.json();
  const parsed = JSON.parse(data.choices[0].message.content);
  return (parsed.invoices || []).map((i: any) => ({
    vendor: i.vendor ?? "—", invoiceNo: i.invoiceNo ?? "—", date: i.date ?? "—",
    dueDate: i.dueDate ?? "—", currency: i.currency ?? "—",
    subtotal: i.subtotal ?? null, tax: i.tax ?? null, total: i.total ?? null,
    lineItems: [], raw: "",
  }));
}

const money = (n: number | null) => (n === null ? "—" : n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));

export default function InvoiceExtractor() {
  const [text, setText] = useState("");
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [apiKey, setApiKey] = useState("");
  const [useAI, setUseAI] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  const run = async (src?: string) => {
    const input = (src ?? text).trim();
    if (!input) { setNote("Paste invoice text or load the sample first."); return; }
    setBusy(true); setNote("");
    try {
      if (useAI && apiKey) {
        setInvoices(await aiExtract(input, apiKey));
        setNote("Extracted with OpenAI.");
      } else {
        setInvoices(splitInvoices(input).map(parseInvoice));
      }
    } catch (e: any) {
      setNote("AI extraction failed (" + e.message + ") — using built-in parser.");
      setInvoices(splitInvoices(input).map(parseInvoice));
    } finally { setBusy(false); }
  };

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    setBusy(true); setNote("Reading file…");
    try {
      const t = file.type.includes("pdf") || file.name.endsWith(".pdf")
        ? await pdfToText(file)
        : await file.text();
      setText(t); setNote("File loaded — click Extract.");
    } catch { setNote("Could not read that file. Try pasting the text instead."); }
    finally { setBusy(false); }
  };

  const exportCsv = () => {
    const blob = new Blob([toCsv(invoices)], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "extracted-invoices.csv"; a.click();
  };

  const totalSum = invoices.reduce((a, i) => a + (i.total ?? 0), 0);
  const vatSum = invoices.reduce((a, i) => a + (i.tax ?? 0), 0);

  return (
    <ToolShell
      eyebrow="Live tool · AI Automation"
      title="AI Invoice & Document Extraction"
      subtitle="Turn messy invoices — PDFs, scans, pasted text — into a clean, structured table you can export to Excel. Works instantly with the built-in parser; plug in an OpenAI key for full AI extraction."
    >
      <div className="grid gap-8 lg:grid-cols-2">
        {/* input */}
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <button onClick={() => { setText(SAMPLE); run(SAMPLE); }} className="rounded-full bg-gradient-to-r from-brand-500 to-violetx px-4 py-2 text-sm font-medium">Load 3 sample invoices</button>
            <label className="cursor-pointer rounded-full border border-white/15 px-4 py-2 text-sm text-white/80 hover:border-white/40">
              Upload PDF / text
              <input type="file" accept=".pdf,.txt,text/*,application/pdf" onChange={onFile} className="hidden" />
            </label>
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste invoice text here — or load the sample. Separate multiple invoices with a line of --- dashes."
            className="h-72 w-full resize-none rounded-2xl border border-white/10 bg-white/5 p-4 text-sm outline-none focus:border-brand-400"
          />

          <div className="glass rounded-2xl p-4">
            <label className="flex items-center gap-2 text-sm text-white/70">
              <input type="checkbox" checked={useAI} onChange={(e) => setUseAI(e.target.checked)} />
              Use AI extraction (OpenAI)
            </label>
            {useAI && (
              <input
                type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)}
                placeholder="sk-… (used only in your browser, never stored)"
                className="mt-3 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none focus:border-brand-400"
              />
            )}
          </div>

          <div className="flex items-center gap-3">
            <button onClick={() => run()} disabled={busy} className="rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-ink transition hover:bg-brand-400 hover:text-white disabled:opacity-50">
              {busy ? "Working…" : "Extract data →"}
            </button>
            {note && <span className="text-xs text-white/50">{note}</span>}
          </div>
        </div>

        {/* output */}
        <div className="space-y-4">
          {invoices.length > 0 ? (
            <>
              <div className="grid grid-cols-3 gap-3">
                <div className="glass rounded-xl p-4"><div className="text-xs text-white/50">Invoices</div><div className="text-xl font-bold">{invoices.length}</div></div>
                <div className="glass rounded-xl p-4"><div className="text-xs text-white/50">Total VAT</div><div className="text-xl font-bold">{money(vatSum)}</div></div>
                <div className="glass rounded-xl p-4"><div className="text-xs text-white/50">Grand total</div><div className="text-xl font-bold gradient-text">{money(totalSum)}</div></div>
              </div>

              <div className="glass overflow-x-auto rounded-2xl p-4">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-white/70">Structured output</h3>
                  <button onClick={exportCsv} className="rounded-full border border-white/15 px-4 py-1.5 text-xs text-white/80 hover:border-white/40">↓ Export CSV</button>
                </div>
                <table className="w-full text-left text-xs">
                  <thead className="text-white/40">
                    <tr><th className="py-2">Vendor</th><th>Invoice #</th><th>Date</th><th className="text-right">Subtotal</th><th className="text-right">VAT</th><th className="text-right">Total</th></tr>
                  </thead>
                  <tbody>
                    {invoices.map((i, idx) => (
                      <tr key={idx} className="border-t border-white/5">
                        <td className="py-2 pr-2 font-medium">{i.vendor}</td>
                        <td className="pr-2 text-white/70">{i.invoiceNo}</td>
                        <td className="pr-2 text-white/60">{i.date}</td>
                        <td className="text-right text-white/70">{money(i.subtotal)}</td>
                        <td className="text-right text-white/70">{money(i.tax)}</td>
                        <td className="text-right font-semibold">{i.currency} {money(i.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-white/40">Built-in parser runs entirely in your browser — no data leaves your device. On real client work we tune the extraction to the exact document set and pipe it straight into your Excel or dashboard.</p>
            </>
          ) : (
            <div className="glass flex h-full min-h-[300px] items-center justify-center rounded-2xl p-8 text-center text-white/40">
              Load the sample or paste invoices, then hit <span className="mx-1 text-white/70">Extract</span> to see the structured table.
            </div>
          )}
        </div>
      </div>
    </ToolShell>
  );
}
