import type { Metadata } from "next";
import { RecentWorksCaseStudy } from "@/components/works/RecentWorksCaseStudy";
import { SiteHeader } from "@/components/SiteHeader";
import { GridBackdrop } from "@/components/GridBackdrop";
import { Footer } from "@/components/Footer";
import { SmoothScroll } from "@/components/SmoothScroll";

export const metadata: Metadata = {
  title: "Recent Works — Bronx Hanratty",
  description: "A gallery of recent projects in Photoshop, Illustrator, and more — posters, album covers, brand marks, and illustrations.",
  openGraph: {
    title: "Recent Works — Bronx Hanratty",
    description: "A gallery of recent projects in Photoshop, Illustrator, and more — posters, album covers, brand marks, and illustrations.",
    url: "/case-study/recent-works",
    siteName: "Bronx Hanratty",
    type: "article",
    images: [{ url: "/og/recent-works.jpg", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Recent Works — Bronx Hanratty",
    description: "A gallery of recent projects in Photoshop, Illustrator, and more — posters, album covers, brand marks, and illustrations.",
    images: ["/og/recent-works.jpg"],
  },
};

export default function RecentWorksPage() {
  return (
    <main className="relative isolate min-h-screen w-full bg-paper text-ink">
      <SmoothScroll />
      <div className="pointer-events-none fixed inset-0 z-0">
        <div aria-hidden className="ambient absolute inset-0" />
        <GridBackdrop />
      </div>
      <SiteHeader />
      <div className="relative z-10">
        <RecentWorksCaseStudy />
        <Footer />
      </div>
    </main>
  );
}
