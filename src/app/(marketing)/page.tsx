import Link from "next/link";
import { Check, X, Workflow, UserCheck, BellRing, LayoutGrid } from "lucide-react";

const problems = [
  "Teams manually rebuild the same workflows from scratch every sprint",
  "No intelligent system exists to automatically follow up on overdue tasks",
  "Work is scattered across tools with no unified view of progress",
];

const solutions = [
  "AI learns your team's patterns and builds workflows automatically",
  "Smart follow-ups chase overdue tasks without any manual effort",
  "One unified dashboard connects Slack, Asana, Google Drive and more",
];

const stats = [
  { value: "$26.5B", label: "Market size 2024" },
  { value: "$78.8B", label: "Projected by 2030" },
  { value: "23.4%", label: "Annual growth (CAGR)" },
  { value: "300M+", label: "Remote workers globally" },
  { value: "4–6 hrs", label: "Wasted per user, per week" },
];

const productSteps = [
  {
    number: "01",
    icon: Workflow,
    title: "AI Workflow Builder",
    description:
      "Alliance scans your tools and automatically creates workflows based on your team's patterns — no manual setup required.",
  },
  {
    number: "02",
    icon: UserCheck,
    title: "Task Auto-Assignment",
    description:
      "AI assigns tasks to the right people based on role and availability, no manual delegation needed ever again.",
  },
  {
    number: "03",
    icon: BellRing,
    title: "Automated Follow-Ups",
    description:
      "The system automatically chases overdue tasks so you never have to be the process police again.",
  },
  {
    number: "04",
    icon: LayoutGrid,
    title: "Unified Dashboard",
    description:
      "One real-time view of every workflow across Slack, Asana and Google Drive — complete visibility in one place.",
  },
];

export default function LandingPage() {
  return (
    <>
      <section className="bg-ink-950">
        <div className="mx-auto max-w-6xl px-6 py-24 sm:py-32">
          <p className="text-sm font-semibold uppercase tracking-widest text-violet-300">
            AI-powered workflow automation for remote teams
          </p>
          <h1 className="mt-6 max-w-3xl text-5xl font-bold tracking-tight text-white sm:text-6xl">
            Do the work. Alliance handles the rest.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-white/70">
            Alliance automates the busywork so your team can focus on what actually matters —
            no more rebuilding workflows from scratch, chasing overdue tasks, or hunting for
            status across five different tools.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              href="/signup"
              className="rounded-full bg-violet-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-600"
            >
              Get started free
            </Link>
            <Link
              href="/pricing"
              className="rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              See pricing
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <p className="text-sm font-semibold uppercase tracking-widest text-coral-500">The problem</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight text-ink-900 sm:text-4xl">
            Remote teams are drowning in manual work
          </h2>
          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {problems.map((problem) => (
              <div key={problem} className="rounded-2xl bg-mist-50 p-6">
                <X className="h-6 w-6 text-coral-500" strokeWidth={2.5} />
                <p className="mt-4 text-base text-ink-800">{problem}</p>
              </div>
            ))}
          </div>
          <p className="mt-10 max-w-2xl text-sm text-ink-700">
            Asana&rsquo;s Anatomy of Work Index found employees spend{" "}
            <span className="font-semibold text-ink-900">60% of their time on &ldquo;work about work&rdquo;</span> —
            not the actual skilled work they were hired to do.
          </p>
        </div>
      </section>

      <section className="bg-mist-50">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <p className="text-sm font-semibold uppercase tracking-widest text-emerald-500">The solution</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight text-ink-900 sm:text-4xl">
            Alliance automates workflows so teams focus on real work
          </h2>
          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {solutions.map((solution) => (
              <div key={solution} className="rounded-2xl bg-white p-6 shadow-sm shadow-ink-900/5">
                <Check className="h-6 w-6 text-emerald-500" strokeWidth={2.5} />
                <p className="mt-4 text-base text-ink-800">{solution}</p>
              </div>
            ))}
          </div>
          <p className="mt-10 max-w-2xl text-lg font-medium italic text-ink-900">
            &ldquo;The only AI copilot that learns how your team works and builds workflows for you
            automatically.&rdquo;
          </p>
        </div>
      </section>

      <section className="bg-ink-900">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <p className="text-sm font-semibold uppercase tracking-widest text-violet-300">Market opportunity</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-4xl">
            A massive, fast-growing global market
          </h2>
          <div className="mt-12 grid grid-cols-2 gap-8 sm:grid-cols-5">
            {stats.map((stat) => (
              <div key={stat.label}>
                <p className="text-3xl font-bold text-white sm:text-4xl">{stat.value}</p>
                <p className="mt-2 text-sm text-white/60">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="product" className="bg-white">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <p className="text-sm font-semibold uppercase tracking-widest text-violet-600">Product</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight text-ink-900 sm:text-4xl">
            How Alliance works
          </h2>
          <div className="mt-12 grid gap-8 sm:grid-cols-2">
            {productSteps.map(({ number, icon: Icon, title, description }) => (
              <div key={number} className="flex gap-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-violet-500/10">
                  <Icon className="h-6 w-6 text-violet-600" strokeWidth={2} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-ink-700/60">{number}</p>
                  <h3 className="mt-1 text-lg font-semibold text-ink-900">{title}</h3>
                  <p className="mt-2 text-sm text-ink-700">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-ink-950">
        <div className="mx-auto max-w-6xl px-6 py-20 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Ready to stop doing work about work?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-white/70">
            Connect Slack, Asana and Google Drive in minutes and let Alliance build your first
            workflow.
          </p>
          <Link
            href="/signup"
            className="mt-8 inline-block rounded-full bg-violet-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-600"
          >
            Get started free
          </Link>
        </div>
      </section>
    </>
  );
}
