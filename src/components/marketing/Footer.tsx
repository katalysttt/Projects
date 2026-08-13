import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-ink-900/10 bg-mist-50">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-bold tracking-tight text-ink-900">ALLIANCE</p>
          <p className="mt-1 text-sm text-ink-700">Do the work. Alliance handles the rest.</p>
        </div>
        <div className="flex gap-6 text-sm text-ink-700">
          <Link href="/pricing" className="hover:text-ink-900">
            Pricing
          </Link>
          <Link href="/signup" className="hover:text-ink-900">
            Get started
          </Link>
        </div>
      </div>
    </footer>
  );
}
