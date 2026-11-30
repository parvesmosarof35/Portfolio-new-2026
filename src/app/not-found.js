import Link from "next/link";
import NotFoundTracker from "@/components/NotFoundTracker";

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center text-center px-4 bg-white dark:bg-[#021329] text-[#041E42] dark:text-white">
      <NotFoundTracker />
      <span className="text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full bg-[#0084FF]/10 text-[#006EE6] dark:text-[#38A3FF] mb-4">
        404 • Page Not Found
      </span>
      <h1 className="text-4xl font-black tracking-tight">
        Oops! This page doesn&apos;t exist.
      </h1>
      <p className="text-sm text-[#526680] dark:text-slate-300 mt-3 max-w-md">
        The link you followed may be broken or moved. Let&apos;s get you back to
        the portfolio.
      </p>
      <Link
        href="/"
        className="mt-6 px-6 py-3 rounded-full text-sm font-bold text-white bg-[#0084FF] hover:bg-[#006EE6] shadow-md shadow-[#0084FF]/25 transition-all"
      >
        Back to Home
      </Link>
    </div>
  );
}
