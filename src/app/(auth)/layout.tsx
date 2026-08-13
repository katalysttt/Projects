import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-mist-50 px-6 py-16">
      <Link href="/" className="mb-8 text-lg font-bold tracking-tight text-ink-900">
        ALLIANCE
      </Link>
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-sm shadow-ink-900/5">{children}</div>
    </div>
  );
}
