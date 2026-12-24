import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import AssessmentForm from "@/components/assessment/AssessmentForm";
import ChatWidget from "@/components/ChatWidget";
import { questions } from "@/components/assessment/questions";
import JsonLd from "@/components/JsonLd";
import { breadcrumbs } from "@/lib/schema";

export const metadata: Metadata = pageMeta({
  path: "/assessment",
  title: "Free AI Opportunity Snapshot | Sacramento AI Agency",
  description:
    `${questions.length} quick questions, then a few about where your time goes. See your top AI opportunities, what they're worth in dollars, and one thing to try tonight.`,
});

export default function AssessmentPage() {
  return (
    <div className="min-h-screen pt-20 bg-primary-dark">
      <JsonLd data={breadcrumbs("Free AI Snapshot", "/assessment")} />
      <ChatWidget />
      <div className="max-w-3xl mx-auto section-padding">
        <AssessmentForm />
      </div>
    </div>
  );
}
