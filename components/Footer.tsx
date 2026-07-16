export default function Footer() {
  return (
    <footer className="border-t border-white/5 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 sm:flex-row">
        <div className="flex items-center gap-2 font-semibold">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-brand-500 to-violetx text-xs font-bold">
            T
          </span>
          Task<span className="-ml-1.5 text-brand-400">Stream</span>
        </div>
        <p className="text-sm text-white/45">
          © {new Date().getFullYear()} TaskStream. Finance · Data · Automation.
        </p>
        <div className="flex gap-5 text-sm text-white/60">
          <a href="mailto:samridhjain007@gmail.com" className="hover:text-white">Email</a>
          <a href="https://www.linkedin.com/in/samridh-jain-564443114" target="_blank" rel="noopener noreferrer" className="hover:text-white">LinkedIn</a>
          <a href="#top" className="hover:text-white">Back to top</a>
        </div>
      </div>
    </footer>
  );
}
