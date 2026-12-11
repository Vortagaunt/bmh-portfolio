import type { Metadata } from "next";
import { YearbookCaseStudy as YearbookPage } from "@/components/yearbook/YearbookCaseStudy";
import { SiteHeader } from "@/components/SiteHeader";
import { GridBackdrop } from "@/components/GridBackdrop";
import { Footer } from "@/components/Footer";
import { SmoothScroll } from "@/components/SmoothScroll";

export const metadata: Metadata = {
  title: "DMJ Yearbook 2025-2026 — Bronx Hanratty",
  description: "Cover, layout system, and editorial design for Dr. Mona Jain Middle School’s 2025–2026 yearbook — a Spotify Wrapped-inspired book.",
  openGraph: {
    title: "DMJ Yearbook 2025-2026 — Bronx Hanratty",
    description: "Cover, layout system, and editorial design for Dr. Mona Jain Middle School’s 2025–2026 yearbook — a Spotify Wrapped-inspired book.",
    url: "/case-study/yearbook-2025",
    siteName: "Bronx Hanratty",
    type: "article",
    images: [{ url: "/og/yearbook-2025.jpg", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "DMJ Yearbook 2025-2026 — Bronx Hanratty",
    description: "Cover, layout system, and editorial design for Dr. Mona Jain Middle School’s 2025–2026 yearbook — a Spotify Wrapped-inspired book.",
    images: ["/og/yearbook-2025.jpg"],
  },
};

export default function YearbookCaseStudy() {
  return (
    <main className="relative isolate min-h-screen w-full bg-paper text-ink">
      <SmoothScroll />
      <div className="pointer-events-none fixed inset-0 z-0">
        <div aria-hidden className="ambient absolute inset-0" />
        <GridBackdrop />
      </div>
      <SiteHeader />
      <div className="relative z-10">
        <YearbookPage />
        <Footer />
      </div>
    </main>
  );
}
