import Link from "next/link";

export function Navbar() {
  return (
    <header className="border-b border-ink-900/10">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link href="/" className="text-lg font-bold tracking-tight text-ink-900">
          ALLIANCE
        </Link>
        <nav className="hidden items-center gap-8 text-sm font-medium text-ink-700 sm:flex">
          <Link href="/#product" className="hover:text-ink-900">
            Product
          </Link>
          <Link href="/pricing" className="hover:text-ink-900">
            Pricing
          </Link>
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-sm font-medium text-ink-700 hover:text-ink-900">
            Log in
          </Link>
          <Link
            href="/signup"
            className="rounded-full bg-ink-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-ink-800"
          >
            Get started free
          </Link>
        </div>
      </div>
    </header>
  );
}
