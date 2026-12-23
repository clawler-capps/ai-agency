import type { Metadata } from "next";
import { DM_Sans, Space_Mono } from "next/font/google";
import "./globals.css";
import "./effects.css";
import SiteChrome from "@/components/SiteChrome";
import { Analytics } from "@vercel/analytics/next";
import GhlTracking from "@/components/GhlTracking";
import MagneticButtons from "@/components/effects/MagneticButtons";
import PageTransitions from "@/components/effects/PageTransitions";
import Reveals from "@/components/effects/Reveals";
import CursorRing from "@/components/effects/CursorRing";
import SectionRail from "@/components/effects/SectionRail";
import HeadingLetters from "@/components/effects/HeadingLetters";

// Self-hosted at build time. Tailwind and globals.css read the two variables.
const dmSans = DM_Sans({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  display: "swap",
  variable: "--font-dm-sans",
});
const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
  variable: "--font-space-mono",
});

export const metadata: Metadata = {
  title: "Sacramento AI Agency | AI Coaching, Assessments & Build Days",
  description:
    "AI Leverage Assessments, 1:1 AI coaching, team Build Days, and embedded AI leadership for Sacramento businesses and larger teams. Measured in hours you get back.",
  openGraph: {
    title: "Sacramento AI Agency | AI Coaching, Assessments & Build Days",
    description:
      "AI Leverage Assessments, 1:1 AI coaching, team Build Days, and embedded AI leadership, measured in hours you get back.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${dmSans.variable} ${spaceMono.variable}`}>
      <body>
        <SiteChrome>{children}</SiteChrome>
        <PageTransitions />
        <MagneticButtons />
        <Reveals />
        <CursorRing />
        <SectionRail />
        <HeadingLetters />
        <Analytics />
        <GhlTracking />
      </body>
    </html>
  );
}
