import type { Metadata } from "next";
import { SITE_URL } from "@/lib/seo";
import { DM_Sans, Space_Mono } from "next/font/google";
import "./globals.css";
import "./effects.css";
import SiteChrome from "@/components/SiteChrome";
import { Analytics } from "@vercel/analytics/next";
import Script from "next/script";
import GhlTracking from "@/components/GhlTracking";
import MagneticButtons from "@/components/effects/MagneticButtons";
import PageTransitions from "@/components/effects/PageTransitions";
import Reveals from "@/components/effects/Reveals";
import CursorRing from "@/components/effects/CursorRing";
import SectionRail from "@/components/effects/SectionRail";
import HeadingLetters from "@/components/effects/HeadingLetters";
import HeadingSweep from "@/components/effects/HeadingSweep";
import ReadingTile from "@/components/effects/ReadingTile";
import ButtonNudge from "@/components/effects/ButtonNudge";
import JsonLd from "@/components/JsonLd";
import { siteSchema } from "@/lib/schema";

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
  metadataBase: new URL(SITE_URL),
  title: "Sacramento AI Agency | AI Coaching, Assessments & Build Days",
  description:
    "AI Leverage Assessments, 1:1 AI coaching, team Build Days and embedded AI leadership for Sacramento businesses and larger teams, measured in hours you get back.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${dmSans.variable} ${spaceMono.variable}`}>
      <body>
        {/* Google tag (gtag.js) */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=AW-18653708490"
          strategy="afterInteractive"
        />
        <Script id="google-tag" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'AW-18653708490');
          `}
        </Script>
        <JsonLd data={siteSchema} />
        <SiteChrome>{children}</SiteChrome>
        <PageTransitions />
        <MagneticButtons />
        <Reveals />
        <CursorRing />
        <SectionRail />
        <HeadingLetters />
        {/* Touch screens */}
        <HeadingSweep />
        <ReadingTile />
        <ButtonNudge />
        <Analytics />
        <GhlTracking />
      </body>
    </html>
  );
}
