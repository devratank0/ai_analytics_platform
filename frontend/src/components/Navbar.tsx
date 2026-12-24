import Link from "next/link";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#101D35] text-sm font-bold text-white">
            VA
          </span>
          <span className="text-sm font-bold tracking-tight text-[#101D35] sm:text-base">
            Verified Analytics
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
          <a href="#features" className="hover:text-[#101D35]">Features</a>
          <a href="#audit-card" className="hover:text-[#101D35]">Audit Card</a>
          <a href="#modes" className="hover:text-[#101D35]">Modes</a>
          <a href="#pricing" className="hover:text-[#101D35]">Pricing</a>
          <a href="#faq" className="hover:text-[#101D35]">FAQ</a>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/app"
            className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            Start Analysing
          </Link>
        </div>
      </div>
    </header>
  );
}
