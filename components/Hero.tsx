"use client";
import { motion } from "framer-motion";

const stats = [
  { value: "5+", label: "Years finance expertise" },
  { value: "40%", label: "Avg. time saved via automation" },
  { value: "100%", label: "Founder-led delivery" },
];

export default function Hero() {
  return (
    <section id="top" className="bg-aurora relative overflow-hidden pt-36 pb-24">
      <div className="grid-lines absolute inset-0 -z-0" />
      <div className="relative z-10 mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="mx-auto max-w-3xl text-center"
        >
          <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-white/70">
            <span className="h-2 w-2 animate-pulse rounded-full bg-cyanx" />
            Finance · Data · Automation — one senior team
          </span>

          <h1 className="mt-6 text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
            We turn <span className="gradient-text">financial chaos</span> into
            <br className="hidden sm:block" /> clean, automated decisions.
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg text-white/65">
            TaskStream is a full-stack operations agency. We build the financial
            models, dashboards, and automations that founders and finance teams
            rely on — delivered by chartered professionals, not juniors.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href="#contact"
              className="group relative w-full rounded-full bg-gradient-to-r from-brand-500 to-violetx px-7 py-3 font-medium shadow-lg shadow-brand-600/30 transition hover:shadow-brand-600/50 sm:w-auto"
            >
              Book a discovery call
            </a>
            <a
              href="#services"
              className="w-full rounded-full border border-white/15 px-7 py-3 font-medium text-white/80 transition hover:border-white/40 hover:text-white sm:w-auto"
            >
              See what we do
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="mx-auto mt-16 grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3"
        >
          {stats.map((s) => (
            <div key={s.label} className="glass rounded-2xl px-6 py-5 text-center">
              <div className="text-3xl font-bold gradient-text">{s.value}</div>
              <div className="mt-1 text-sm text-white/60">{s.label}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
