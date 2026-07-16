"use client";
import Reveal from "./Reveal";

export default function Contact() {
  return (
    <section id="contact" className="relative overflow-hidden py-28">
      <div className="bg-aurora absolute inset-0" />
      <div className="relative z-10 mx-auto max-w-3xl px-6 text-center">
        <Reveal>
          <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">
            Let's get your numbers <span className="gradient-text">working for you</span>.
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-white/65">
            Tell us the bottleneck. We'll come back with a clear scope, a fixed
            timeline, and a price — usually within a day.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href="mailto:samridhjain007@gmail.com?subject=Project%20enquiry%20for%20TaskStream"
              className="w-full rounded-full bg-gradient-to-r from-brand-500 to-violetx px-8 py-3.5 font-medium shadow-lg shadow-brand-600/30 transition hover:shadow-brand-600/50 sm:w-auto"
            >
              Email us
            </a>
            <a
              href="https://www.linkedin.com/in/samridh-jain-564443114"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full rounded-full border border-white/15 px-8 py-3.5 font-medium text-white/80 transition hover:border-white/40 hover:text-white sm:w-auto"
            >
              Connect on LinkedIn
            </a>
          </div>

          <div className="mt-8 text-sm text-white/50">
            Based in Dubai · Working with clients worldwide
          </div>
        </Reveal>
      </div>
    </section>
  );
}
