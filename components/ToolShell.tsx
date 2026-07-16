"use client";
import Link from "next/link";
import type { ReactNode } from "react";

export default function ToolShell({
  eyebrow,
  title,
  subtitle,
  children,
  downloadHref,
  downloadLabel,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: ReactNode;
  downloadHref?: string;
  downloadLabel?: string;
}) {
  return (
    <main className="relative min-h-screen">
      <div className="bg-aurora pointer-events-none absolute inset-x-0 top-0 h-64" />
      <header className="relative z-10 border-b border-white/5 bg-ink/60 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-brand-500 to-violetx text-sm font-bold">T</span>
            Task<span className="-ml-1.5 text-brand-400">Stream</span>
          </Link>
          <Link href="/#portfolio" className="text-sm text-white/60 transition hover:text-white">
            ← Back to portfolio
          </Link>
        </div>
      </header>

      <section className="relative z-10 mx-auto max-w-6xl px-6 pt-12">
        <span className="text-sm font-medium uppercase tracking-widest text-brand-400">{eyebrow}</span>
        <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
            <p className="mt-2 max-w-2xl text-white/60">{subtitle}</p>
          </div>
          {downloadHref && (
            <a
              href={downloadHref}
              className="shrink-0 rounded-full border border-white/15 px-5 py-2.5 text-sm font-medium text-white/80 transition hover:border-white/40 hover:text-white"
              download
            >
              ↓ {downloadLabel ?? "Download sample"}
            </a>
          )}
        </div>
      </section>

      <section className="relative z-10 mx-auto max-w-6xl px-6 py-10">{children}</section>

      <footer className="relative z-10 border-t border-white/5 py-8 text-center text-sm text-white/40">
        Built by TaskStream · Finance · Data · Automation ·{" "}
        <Link href="/#contact" className="text-brand-400 hover:text-white">Start a project</Link>
      </footer>
    </main>
  );
}
