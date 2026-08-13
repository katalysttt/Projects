import Link from "next/link";
import { redirect } from "next/navigation";
import { requireWorkspaceForCurrentUser } from "@/lib/workspace";
import { DashboardNav } from "@/components/dashboard/DashboardNav";
import { SignOutButton } from "@/components/dashboard/SignOutButton";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  let workspace;
  try {
    ({ workspace } = await requireWorkspaceForCurrentUser());
  } catch {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen bg-mist-50">
      <aside className="hidden w-64 shrink-0 border-r border-ink-900/10 bg-white p-6 sm:block">
        <Link href="/" className="text-lg font-bold tracking-tight text-ink-900">
          ALLIANCE
        </Link>
        <p className="mt-1 truncate text-xs text-ink-700/70">{workspace.name}</p>
        <div className="mt-8">
          <DashboardNav />
        </div>
      </aside>
      <div className="flex-1">
        <header className="flex items-center justify-between border-b border-ink-900/10 bg-white px-6 py-4 sm:hidden">
          <Link href="/" className="text-lg font-bold tracking-tight text-ink-900">
            ALLIANCE
          </Link>
          <SignOutButton />
        </header>
        <header className="hidden items-center justify-end border-b border-ink-900/10 bg-white px-6 py-4 sm:flex">
          <SignOutButton />
        </header>
        <main className="p-6 sm:p-10">{children}</main>
      </div>
    </div>
  );
}
