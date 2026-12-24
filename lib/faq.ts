// Shown on the homepage and repeated word for word in its FAQPage data.
import { BUILD_DAY_FORMAT } from "@/lib/site";

export const faqs = [
  {
    q: "I'm not technical. Is this for me?",
    a: "Yes. The interview is a conversation about how your business works. You don't need to know what an API is.",
  },
  {
    q: "I'm brand new to AI. Will I be lost?",
    a: "No. We start from zero and only recommend tools you can actually use. Most clients find a quick win they can run themselves the same week.",
  },
  {
    q: "How long does it take?",
    a: "The AI Leverage Assessment is a one-hour interview per person, with your Leverage Map delivered within days. Coaching runs weekly, and most people ship their first real build within the first few sessions.",
  },
  {
    q: "What kinds of businesses do you work with?",
    a: "Owner-operated and mid-market businesses in the Sacramento region (construction, real estate, professional services, healthcare, agriculture, and franchises), plus divisions of mid-size and enterprise companies (energy, logistics, industrials) with real operating data flowing and no AI capability on top of it yet. If your team is doing repetitive manual work, you're a fit.",
  },
  {
    q: "What if I don't implement anything after the assessment?",
    a: "The plan is yours regardless. Every play includes a path you can run on the AI tools you already have, often at $0 in added tool cost, and the plan ends with concrete start-Monday steps.",
  },
  {
    q: "How do I know it's actually working?",
    a: "We write down what each fix should save you, then check the real number after it's built. The assessment sets a target in hours per week, and a build only counts once you confirm the hours it saves in practice.",
  },
  {
    q: "What about patient or client data?",
    a: "For clinics, law firms, CPAs, and insurance offices: we start with work that needs no sensitive data at all, like scheduling, intake forms, follow-ups, and reports from numbers you already strip of names. When a build does touch patient or client records, it runs inside your own accounts, and a person checks anything before it goes out. If your practice needs a Business Associate Agreement, ask us before we start. Full details are on our Trust page.",
    link: { href: "/trust", label: "Read how we handle data →" },
  },
  {
    q: "We're a public company. How do you handle data, security, and compliance?",
    a: "Your data stays in your accounts, and a human checks anything before it goes to a client. Everything is built under your access controls and approved tools, so nothing leaves your systems. NDAs are standard, and embedded engagements include a written governance framework for your division as a named deliverable.",
  },
  {
    q: "Do you run on-site events?",
    a: `Yes. The AI Build Day is ${BUILD_DAY_FORMAT} where every person on your team ships a real tool for their own real problem, with your own people (the ones we trained first) coaching alongside me. Every tool leaves as a saved, reusable recipe your team keeps using.`,
  },
];
