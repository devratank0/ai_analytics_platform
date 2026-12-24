import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-[#101D35] text-slate-300">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="text-base font-bold text-white">Verified Analytics Intelligence</p>
          <p className="mt-1 text-sm text-slate-400">
            Your Data. Your Questions. Verified Answers.
          </p>
        </div>
        <div className="flex flex-wrap gap-5 text-sm">
          <Link href="/app" className="hover:text-white">Workspace</Link>
          <a href="#features" className="hover:text-white">Features</a>
          <a href="#pricing" className="hover:text-white">Pricing</a>
          <a href="#security" className="hover:text-white">Security</a>
        </div>
      </div>
    </footer>
  );
}
