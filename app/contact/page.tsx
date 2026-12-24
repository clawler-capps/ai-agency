import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import ContactForm from "@/components/ContactForm";
import BookingLink from "@/components/BookingLink";
import ChatWidget, { ChatLink } from "@/components/ChatWidget";
import { FOUNDER } from "@/lib/site";
import Opening from "@/components/effects/Opening";
import JsonLd from "@/components/JsonLd";
import { breadcrumbs } from "@/lib/schema";

export const metadata: Metadata = pageMeta({
  path: "/contact",
  title: "Contact Tyler Capps in Sacramento | Sacramento AI Agency",
  description:
    "Have a question that isn't about booking a call? Send us a note and a real person will read it. Sacramento AI Agency is based in Sacramento, CA.",
});

export default function ContactPage() {
  return (
    <div className="pt-20 bg-paper">
      <JsonLd data={breadcrumbs("Contact", "/contact")} />
      <ChatWidget />
      {/* Header */}
      <section data-open="contact" className="section-padding bg-paper border-b border-border">
        <Opening id="contact" />
        <div className="max-w-2xl mx-auto text-center">
          <p className="rise-light eyebrow mb-4">Say Hello</p>
          <h1 className="rise-light [--d:80ms] text-4xl sm:text-5xl font-black text-ink tracking-tight mb-6">
            Let&apos;s talk.
          </h1>
          <p className="rise-light [--d:160ms] text-lg text-muted leading-relaxed">
            Ready to book? The{" "}
            <BookingLink
              location="contact"
              label="intro call"
              className="text-accent-ink font-semibold underline underline-offset-2 hover:opacity-80 transition-opacity"
            >
              intro call
            </BookingLink>{" "}
            is the fastest way in. But if you&apos;ve got a question, an idea, or
            anything else on your mind, this is your spot. Drop us a note below and a
            real person will read it.
          </p>
          <div className="rise-light [--d:240ms] mt-6">
            <ChatLink asButton className="px-6 py-3">
              Need a quick answer? Ask our AI →
            </ChatLink>
          </div>
        </div>
      </section>

      {/* Direct details */}
      <section className="px-4 sm:px-6 lg:px-8 py-8 bg-paper">
        <dl data-rise-group data-steps-back="tiles" className={`max-w-2xl mx-auto grid grid-cols-1 gap-4 text-center ${FOUNDER.phone ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
          {FOUNDER.phone && (
            <div className="card p-4">
              <dt className="eyebrow mb-1">Phone</dt>
              <dd className="text-ink font-semibold">
                <a href={`tel:${FOUNDER.phone.replace(/[^\d+]/g, "")}`} className="hover:text-accent-ink">{FOUNDER.phone}</a>
              </dd>
            </div>
          )}
          <div className="card p-4">
            <dt className="eyebrow mb-1">Email</dt>
            <dd className="text-ink font-semibold text-sm break-all">
              <a href={`mailto:${FOUNDER.email}`} className="hover:text-accent-ink">{FOUNDER.email}</a>
            </dd>
          </div>
          <div className="card p-4">
            <dt className="eyebrow mb-1">Based in</dt>
            <dd className="text-ink font-semibold">{FOUNDER.city}</dd>
          </div>
        </dl>
      </section>

      {/* Form */}
      <section className="section-padding bg-cream section-divider">
        <ContactForm />
        <p className="mt-8 text-center text-sm text-muted max-w-xl mx-auto">
          I&apos;m based in Sacramento, so replies come from me directly. Thanks for
          your patience, and talk soon.
        </p>
      </section>
    </div>
  );
}
