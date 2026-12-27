import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import PricingCard from "@/components/PricingCard";
import BookingLink from "@/components/BookingLink";
import ChatWidget from "@/components/ChatWidget";
import JsonLd from "@/components/JsonLd";
import { breadcrumbs, servicesSchema } from "@/lib/schema";

export const metadata: Metadata = pageMeta({
  path: "/pricing",
  title: "AI Coaching and Assessment Pricing | Sacramento AI Agency",
  description:
    "Start with a $997 Best-Return Business Case, an AI assessment, then 1:1 AI coaching for Sacramento businesses and larger teams.",
});

// ── The Best-Return Business Case: what the assessment deliverable contains ───
const planSections = [
  {
    number: "01",
    title: "Executive Summary: Where You Are, and What's Next",
    description:
      "An honest read on where you stand with AI today and what's possible, with a headline number in hours per week and dollars per year.",
    color: "border-green-border bg-green-light",
    labelColor: "text-green",
  },
  {
    number: "02",
    title: "Priority Map: Impact vs. Effort",
    description:
      "Every recommendation plotted on a business-impact × effort grid, so the quick wins stand out and the bigger builds get a place in the schedule.",
    color: "border-blue-border bg-blue-light",
    labelColor: "text-blue",
  },
  {
    number: "03",
    title: "Solutions Ranked by Payoff, Two Paths Each",
    description:
      "Each recommendation comes with two paths, a polished build or a version that runs on tools you already pay for, plus three numbers: hours it saves, what it costs to run, what it nets you per year.",
    color: "border-accent/30 bg-accent/light",
    labelColor: "text-accent-ink",
  },
  {
    number: "04",
    title: "Financial Impact + Start-Monday Next Steps",
    description:
      "Hours saved × $100/hr, counted per year. Then a short list of what to do Monday so momentum starts the same week.",
    color: "border-purple-border bg-purple-light",
    labelColor: "text-purple-ink",
  },
];

// ── Enable: coaching, built on the three S's ──────────────────────────────────
const threeSs = [
  {
    letter: "S1",
    name: "Source",
    outcome:
      "Your AI assistant learns your role, your context, and your voice, so its answers start sounding like you.",
    color: "border-green-border bg-green-light",
    labelColor: "text-green",
  },
  {
    letter: "S2",
    name: "Skills",
    outcome:
      "Any task you do more than once becomes a reusable Skill: your best work, saved as a tool you can call up in one click.",
    color: "border-blue-border bg-blue-light",
    labelColor: "text-blue",
  },
  {
    letter: "S3",
    name: "Systems",
    outcome:
      "The repetitive parts run on their own, starting with the hours your business case flagged as worth the most.",
    color: "border-accent/30 bg-accent/light",
    labelColor: "text-accent-ink",
  },
];

export default function PricingPage() {
  return (
    <div className="pt-20 bg-paper">
      <JsonLd data={breadcrumbs("Pricing", "/pricing")} />
      <JsonLd data={servicesSchema} />
      <ChatWidget />
      {/* Header */}
      <section id="top" data-section="Top" className="section-padding bg-paper border-b border-border">
        <div className="max-w-4xl mx-auto">
          <p className="eyebrow mb-4">The Service Ladder</p>
          <h1 className="text-5xl sm:text-6xl font-black text-ink tracking-tight mb-6">
            Assess.{" "}<br />
            <span className="text-accent">Enable.</span>
          </h1>
          <p className="text-lg text-muted max-w-xl leading-relaxed">
            Every engagement starts with the <strong className="text-ink">$997 Best-Return
            Business Case</strong>. Each rung
            after that is only recommended once the scoreboard shows it will pay for itself.
          </p>
        </div>
      </section>

      {/* Assess: Best-Return Business Case */}
      <section id="assessment" data-section="Assessment" className="section-padding bg-cream section-divider">
        <div className="max-w-3xl mx-auto">
          <PricingCard showBookingButton={true} />
        </div>
      </section>

      {/* Inside your Best-Return Business Case */}
      <section id="leverage-map" data-section="Your business case" className="section-padding bg-paper section-divider">
        <div className="max-w-5xl mx-auto">
          <div data-rise-group className="mb-12">
            <p className="eyebrow mb-3">What You Receive</p>
            <h2 className="text-3xl sm:text-4xl font-black text-ink tracking-tight">
              Inside your Best-Return Business Case
            </h2>
            <p className="mt-4 text-muted text-sm max-w-xl">
              A per-person plan ranked by payoff, biggest first. It's built from your
              workflows, your systems, and your numbers.
            </p>
          </div>

          <div data-rise-group data-steps-back="tiles" className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {planSections.map((s, i) => (
              <div key={i} className={`rounded-2xl border p-6 ${s.color}`}>
                <div className={`text-xs font-mono font-bold mb-3 ${s.labelColor}`}>
                  SECTION {s.number}
                </div>
                <h3 className="font-bold text-ink mb-2">{s.title}</h3>
                <p className="text-sm text-muted leading-relaxed">{s.description}</p>
              </div>
            ))}
          </div>

          <div data-rise className="mt-6 p-6 rounded-2xl bg-ink text-white">
            <p className="font-mono text-xs tracking-widest uppercase text-accent mb-2">
              Then we keep score
            </p>
            <p className="text-sm text-white/80 leading-relaxed">
              The assessment sets a target. From there, every engagement runs against a{" "}
              <strong className="text-white">scoreboard</strong>: a build only counts
              as realized once you confirm the real hours it saves in practice. You always
              know what your investment has returned.
            </p>
          </div>
        </div>
      </section>

      {/* Enable: AI Fluency Coaching */}
      <section id="enable" data-section="Coaching" className="section-padding bg-cream section-divider">
        <div className="max-w-5xl mx-auto">
          <div data-rise-group className="mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-light border border-blue-border text-blue text-xs font-mono font-bold mb-4">
              Enable
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-ink tracking-tight">
              AI Fluency Coaching
            </h2>
            <div className="flex items-baseline gap-2 mt-3">
              <span className="text-2xl font-black text-ink">$1,500</span>
              <span className="text-muted font-mono text-sm">per person</span>
            </div>
            <p className="mt-3 text-muted max-w-xl">
              The From Tool to System program: 1:1 coaching built around how each person
              actually works. Three working sessions. Remote across
              the U.S. &amp; Canada, in-person option in Sacramento.
            </p>
          </div>

          <div data-rise-group data-steps-back="tiles" className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {threeSs.map((s, i) => (
              <div key={i} className={`rounded-2xl border p-6 ${s.color}`}>
                <div className={`text-xs font-mono font-bold mb-3 ${s.labelColor}`}>
                  {s.letter} · {s.name.toUpperCase()}
                </div>
                <h3 className="font-bold text-ink mb-2">{s.name}</h3>
                <p className="text-sm text-muted leading-relaxed">{s.outcome}</p>
              </div>
            ))}
          </div>

          <div data-rise className="mt-8">
            <BookingLink
              location="pricing-enable"
              label="Book a Call to Discuss Team Coaching"
              className="btn-primary px-8 py-3 inline-flex"
            >
              Book a Call to Discuss Team Coaching
            </BookingLink>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="where-you-sit" data-section="Where you sit" className="section-padding bg-paper section-divider">
        <div data-rise-group className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-black text-ink tracking-tight mb-4">
            Not sure where you sit on the ladder?
          </h2>
          <p className="text-muted mb-8 leading-relaxed">
            Book a free 20-min call. We&apos;ll listen to how your team works, ask a few
            questions, and tell you honestly whether a business case makes sense right now.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <BookingLink
              location="pricing-cta"
              label="Book a free 20-min call →"
              className="btn-primary px-8 py-4 w-full sm:w-auto"
            >
              Book a free 20-min call →
            </BookingLink>
            <Link href="/#faq" className="btn-secondary px-8 py-4 w-full sm:w-auto">
              Read the FAQ
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
