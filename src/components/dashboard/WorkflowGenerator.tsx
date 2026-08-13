"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";

export function WorkflowGenerator() {
  const router = useRouter();
  const [prompt, setPrompt] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function generate() {
    startTransition(async () => {
      setError(null);
      const res = await fetch("/api/workflows/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: prompt || undefined }),
      });
      const body = await res.json();
      if (!res.ok) {
        setError(body.error ?? "Workflow generation failed.");
        return;
      }
      setPrompt("");
      router.refresh();
    });
  }

  return (
    <div className="rounded-2xl bg-ink-950 p-6">
      <div className="flex items-center gap-2 text-violet-300">
        <Sparkles className="h-4 w-4" />
        <p className="text-sm font-semibold">AI Workflow Builder</p>
      </div>
      <p className="mt-2 text-sm text-white/70">
        Describe what you want automated, or leave it blank and let Alliance analyze your
        connected tools and task patterns to propose one.
      </p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g. Nudge whoever owns a task the day before it's due"
          className="flex-1 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/40 outline-none focus:border-violet-400"
        />
        <button
          onClick={generate}
          disabled={isPending}
          className="rounded-full bg-violet-500 px-5 py-2 text-sm font-semibold text-white transition hover:bg-violet-600 disabled:opacity-60"
        >
          {isPending ? "Generating…" : "Generate workflow"}
        </button>
      </div>
      {error && <p className="mt-3 text-sm text-coral-500">{error}</p>}
    </div>
  );
}
