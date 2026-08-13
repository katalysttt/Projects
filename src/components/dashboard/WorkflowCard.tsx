"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Trash2 } from "lucide-react";

interface WorkflowStep {
  type: string;
  config: Record<string, unknown>;
}

interface WorkflowRun {
  id: string;
  status: string;
  summary: string | null;
  ranAt: string;
}

export function WorkflowCard({
  id,
  name,
  description,
  status,
  trigger,
  steps,
  generatedByAi,
  runs,
}: {
  id: string;
  name: string;
  description: string;
  status: "DRAFT" | "ACTIVE" | "PAUSED";
  trigger: { type: string; config: Record<string, unknown> };
  steps: WorkflowStep[];
  generatedByAi: boolean;
  runs: WorkflowRun[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function setStatus(next: "ACTIVE" | "PAUSED") {
    startTransition(async () => {
      await fetch(`/api/workflows/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      router.refresh();
    });
  }

  function remove() {
    startTransition(async () => {
      await fetch(`/api/workflows/${id}`, { method: "DELETE" });
      router.refresh();
    });
  }

  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm shadow-ink-900/5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            {generatedByAi && <Sparkles className="h-4 w-4 text-violet-500" />}
            <h3 className="text-base font-semibold text-ink-900">{name}</h3>
          </div>
          <p className="mt-1 text-sm text-ink-700">{description}</p>
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
            status === "ACTIVE"
              ? "bg-emerald-500/10 text-emerald-600"
              : status === "PAUSED"
                ? "bg-ink-900/5 text-ink-700"
                : "bg-violet-500/10 text-violet-600"
          }`}
        >
          {status}
        </span>
      </div>

      <div className="mt-4 rounded-xl bg-mist-50 p-4 text-xs text-ink-700">
        <p>
          <span className="font-semibold text-ink-900">Trigger:</span> {trigger.type.replace("_", " ")}
          {Object.keys(trigger.config).length > 0 && ` (${JSON.stringify(trigger.config)})`}
        </p>
        <p className="mt-1">
          <span className="font-semibold text-ink-900">Steps:</span>{" "}
          {steps.map((s) => s.type.replace("_", " ")).join(" → ")}
        </p>
      </div>

      {runs.length > 0 && (
        <p className="mt-3 text-xs text-ink-700/60">
          Last run: {new Date(runs[0].ranAt).toLocaleString()} — {runs[0].summary}
        </p>
      )}

      <div className="mt-5 flex items-center gap-3">
        {status !== "ACTIVE" && (
          <button
            onClick={() => setStatus("ACTIVE")}
            disabled={isPending}
            className="rounded-full bg-ink-900 px-4 py-2 text-xs font-semibold text-white hover:bg-ink-800 disabled:opacity-60"
          >
            Activate
          </button>
        )}
        {status === "ACTIVE" && (
          <button
            onClick={() => setStatus("PAUSED")}
            disabled={isPending}
            className="rounded-full border border-ink-900/15 px-4 py-2 text-xs font-semibold text-ink-800 hover:bg-ink-900/5 disabled:opacity-60"
          >
            Pause
          </button>
        )}
        <button
          onClick={remove}
          disabled={isPending}
          className="ml-auto flex items-center gap-1.5 text-xs font-semibold text-ink-700/60 hover:text-coral-500 disabled:opacity-60"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete
        </button>
      </div>
    </div>
  );
}
