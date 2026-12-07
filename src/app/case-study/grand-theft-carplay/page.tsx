import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { GridBackdrop } from "@/components/GridBackdrop";
import { Footer } from "@/components/Footer";
import { SmoothScroll } from "@/components/SmoothScroll";
import { GtcCaseStudy } from "@/components/gtc/GtcCaseStudy";

const TITLE = "Grand Theft CarPlay — Bronx Hanratty";
const DESCRIPTION =
  "A fan-made navigation and radio app for iPhone and CarPlay: real turn-by-turn directions drawn like the minimap from every Grand Theft Auto game, and all nine soundtracks in a Cover Flow.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/case-study/grand-theft-carplay",
    siteName: "Bronx Hanratty",
    type: "article",
    images: [{ url: "/og/grand-theft-carplay.jpg", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/og/grand-theft-carplay.jpg"],
  },
};

export default function GrandTheftCarPlayCaseStudy() {
  return (
    <main className="relative isolate min-h-screen w-full bg-paper text-ink">
      <SmoothScroll />
      <div className="pointer-events-none fixed inset-0 z-0">
        <div aria-hidden className="ambient absolute inset-0" />
        <GridBackdrop />
      </div>
      <SiteHeader />
      <div className="relative z-10">
        <GtcCaseStudy />
        <Footer />
      </div>
    </main>
  );
}
