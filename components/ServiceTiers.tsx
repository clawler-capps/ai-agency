import Link from "next/link";
import BookingLink from "@/components/BookingLink";
import { ASSESSMENT_CHECKOUT_URL, GUARANTEE } from "@/lib/site";

const tiers = [
  {
    number: "Assess",
    name: "Best-Return Business Case",
    price: "$997",
    priceNote: "for one leader",
    tagline:
      "Know your best AI moves before you commit to anything. Each one is ranked, priced, and backed by real numbers.",
    highlights: [
      "Finds the few places AI will make a real difference for your business, whether that's an off-the-shelf tool, a custom build, or a setup in the AI assistant you already use",
      "Your business case: a ranked to-do list of what to automate first, what it costs, and what it's worth per year",
      GUARANTEE,
      "We write down what each fix should save you, then check the real number after it's built",
    ],
    cta: "See What's Inside",
    ctaHref: "/pricing#assess",
    color: "border-green-border",
    badgeColor: "bg-green-light text-green border-green-border",
    ctaColor: "bg-green hover:bg-green-hover text-white",
  },
  {
    number: "Enable",
    name: "AI Fluency Coaching",
    price: "$1,500",
    priceNote: "per person",
    tagline: "1:1 coaching. Three working sessions.",
    highlights: [
      "Source: their AI assistant learns their world and starts sounding like them",
      "Skills: any task done more than once becomes a Skill, a saved recipe the AI follows the same way every time",
      "Systems: weekly reports, briefings, and follow-ups run on their own",
    ],
    cta: "See Coaching Details",
    ctaHref: "/pricing#enable",
    color: "border-blue-border",
    badgeColor: "bg-blue-light text-blue border-blue-border",
    ctaColor: "bg-blue hover:bg-blue-hover text-white",
  },
];

export default function ServiceTiers() {
  return (
    <section
      id="ladder"
      data-section="Service ladder"
      className="section-padding bg-cream section-divider">
      <div className="max-w-6xl mx-auto">
        <div data-rise-group className="mb-8 lg:mb-10">
          <p className="eyebrow mb-3">The Service Ladder</p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-ink tracking-tight">
            Assess → Enable
          </h2>
          <p className="mt-4 text-lg text-muted max-w-xl">
            Every engagement starts with the Best-Return Business Case. Each rung after
            that is only recommended once the scoreboard shows it will pay for itself.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {tiers.map((tier, i) => (
            <div key={i} data-grow-scope className={`card-hover flex flex-col p-6 sm:p-8 border-2 ${tier.color}`}>
              <div className="flex items-start justify-between mb-4">
                <span className={`inline-block px-2.5 py-1 rounded-md text-xs font-mono font-bold border ${tier.badgeColor}`}>
                  {tier.number}
                </span>
                <div className="text-right">
                  <div className="text-2xl font-black text-ink">{tier.price}</div>
                  <div className="text-xs text-muted font-mono">{tier.priceNote}</div>
                </div>
              </div>

              <h3 className="text-xl font-bold text-ink mb-2">{tier.name}</h3>
              <p className="text-sm text-muted mb-5 leading-relaxed">{tier.tagline}</p>

              <ul className="space-y-2 mb-6">
                {tier.highlights.map((item, j) => (
                  <li key={j} className="flex items-start gap-2 text-sm text-ink/80">
                    <span className="mt-0.5 shrink-0">→</span>
                    {item}
                  </li>
                ))}
              </ul>

              {tier.number === "Assess" ? (
                <div className="mt-auto grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <BookingLink
                    location="tiers-assess-buy"
                    magnetic
                    label="Book your business case"
                    href={ASSESSMENT_CHECKOUT_URL}
                    className={`inline-flex items-center justify-center w-full py-3 rounded-xl text-sm font-semibold transition-colors ${tier.ctaColor}`}
                  >
                    Book your business case →
                  </BookingLink>
                  <BookingLink
                    location="tiers-assess-call"
                    label="Start with a free 20-min call"
                    className="inline-flex items-center justify-center w-full py-3 rounded-xl text-sm font-semibold border border-ink/20 text-ink hover:border-ink/40 hover:bg-ink/5 transition-colors"
                  >
                    Start with a free 20-min call
                  </BookingLink>
                  <Link href={tier.ctaHref} data-grow={tier.number.toLowerCase()} className="sm:col-span-2 text-center text-xs text-muted underline hover:text-ink">
                    {tier.cta}
                  </Link>
                </div>
              ) : (
                <Link
                  href={tier.ctaHref}
                  data-grow={tier.ctaHref.split("#")[1]}
                  className={`mt-auto inline-flex items-center justify-center w-full py-3 rounded-xl text-sm font-semibold transition-colors ${tier.ctaColor}`}
                >
                  {tier.cta}
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
