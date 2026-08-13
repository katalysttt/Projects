"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { MessageSquare, CheckSquare, HardDrive } from "lucide-react";

const PROVIDER_ICONS = {
  slack: MessageSquare,
  asana: CheckSquare,
  google_drive: HardDrive,
} as const;

export function IntegrationCard({
  provider,
  name,
  description,
  connected,
  meta,
  showSync,
}: {
  provider: "slack" | "asana" | "google_drive";
  name: string;
  description: string;
  connected: boolean;
  meta?: string | null;
  showSync?: boolean;
}) {
  const Icon = PROVIDER_ICONS[provider];
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  function disconnect() {
    startTransition(async () => {
      await fetch(`/api/integrations/${provider}`, { method: "DELETE" });
      router.refresh();
    });
  }

  function sync() {
    startTransition(async () => {
      setSyncMessage(null);
      const res = await fetch("/api/tasks/sync", { method: "POST" });
      const body = await res.json();
      setSyncMessage(res.ok ? `Synced ${body.synced} task(s).` : body.error);
      router.refresh();
    });
  }

  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm shadow-ink-900/5">
      <div className="flex items-start justify-between">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-violet-500/10">
          <Icon className="h-5 w-5 text-violet-600" />
        </div>
        {connected && (
          <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-600">
            Connected
          </span>
        )}
      </div>
      <h3 className="mt-4 text-base font-semibold text-ink-900">{name}</h3>
      <p className="mt-1 text-sm text-ink-700">{description}</p>
      {meta && <p className="mt-2 text-xs text-ink-700/60">{meta}</p>}

      <div className="mt-5 flex items-center gap-3">
        {connected ? (
          <button
            onClick={disconnect}
            disabled={isPending}
            className="rounded-full border border-ink-900/15 px-4 py-2 text-xs font-semibold text-ink-800 hover:bg-ink-900/5 disabled:opacity-60"
          >
            Disconnect
          </button>
        ) : (
          <a
            href={`/api/integrations/${provider}/connect`}
            className="rounded-full bg-ink-900 px-4 py-2 text-xs font-semibold text-white hover:bg-ink-800"
          >
            Connect
          </a>
        )}
        {connected && showSync && (
          <button
            onClick={sync}
            disabled={isPending}
            className="rounded-full bg-violet-500 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-600 disabled:opacity-60"
          >
            Sync tasks
          </button>
        )}
      </div>
      {syncMessage && <p className="mt-3 text-xs text-ink-700">{syncMessage}</p>}
    </div>
  );
}
