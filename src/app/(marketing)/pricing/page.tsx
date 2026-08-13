import Link from "next/link";
import { Check } from "lucide-react";

const tiers = [
  {
    name: "Free",
    price: "$0",
    popular: false,
    features: ["Up to 3 users", "3 active workflows", "1 integration (Slack)", "Basic AI suggestions"],
    roi: null,
  },
  {
    name: "Starter",
    price: "$13",
    popular: true,
    features: ["Up to 15 users", "10 active workflows", "3 integrations", "Full AI suggestions"],
    roi: "30x ROI",
  },
  {
    name: "Pro",
    price: "$27",
    popular: false,
    features: ["Unlimited users", "Unlimited workflows", "All integrations", "Advanced AI + analytics"],
    roi: "37x ROI",
  },
];

export default function PricingPage() {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <p className="text-sm font-semibold uppercase tracking-widest text-violet-600">Business model</p>
        <h1 className="mt-3 max-w-2xl text-4xl font-bold tracking-tight text-ink-900">
          Freemium SaaS with a clear upgrade path
        </h1>
        <p className="mt-4 max-w-xl text-ink-700">
          At $13/month Alliance saves each user roughly $400 worth of productivity — about a 30x
          return. Enterprise pricing is available on request.
        </p>

        <div className="mt-14 grid gap-6 sm:grid-cols-3">
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className={`relative rounded-2xl p-8 ${
                tier.popular ? "bg-ink-950 text-white" : "bg-mist-50 text-ink-900"
              }`}
            >
              {tier.popular && (
                <span className="absolute -top-3 left-8 rounded-full bg-violet-500 px-3 py-1 text-xs font-semibold text-white">
                  Most popular
                </span>
              )}
              <h2 className="text-lg font-semibold">{tier.name}</h2>
              <p className="mt-4 text-4xl font-bold">
                {tier.price}
                <span className={`text-base font-medium ${tier.popular ? "text-white/60" : "text-ink-700"}`}>
                  {" "}
                  / user / mo
                </span>
              </p>
              <ul className="mt-8 space-y-3">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm">
                    <Check
                      className={`mt-0.5 h-4 w-4 shrink-0 ${tier.popular ? "text-violet-300" : "text-emerald-500"}`}
                    />
                    <span className={tier.popular ? "text-white/90" : "text-ink-800"}>{feature}</span>
                  </li>
                ))}
              </ul>
              {tier.roi && (
                <p className={`mt-6 text-sm font-semibold ${tier.popular ? "text-violet-300" : "text-emerald-600"}`}>
                  {tier.roi}
                </p>
              )}
              <Link
                href="/signup"
                className={`mt-8 block rounded-full px-5 py-2.5 text-center text-sm font-semibold transition ${
                  tier.popular
                    ? "bg-violet-500 text-white hover:bg-violet-600"
                    : "bg-ink-900 text-white hover:bg-ink-800"
                }`}
              >
                Get started
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
