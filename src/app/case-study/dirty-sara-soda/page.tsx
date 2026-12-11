import type { Metadata } from "next";
import { SodaCaseStudy } from "@/components/soda/SodaCaseStudy";
import { SiteHeader } from "@/components/SiteHeader";
import { GridBackdrop } from "@/components/GridBackdrop";
import { Footer } from "@/components/Footer";
import { SmoothScroll } from "@/components/SmoothScroll";

export const metadata: Metadata = {
  title: "Dirty Sara-Soda — Bronx Hanratty",
  description:
    "Real branding for a real business — the launch mark and identity for Dirty Sara-Soda, a family-run mobile dirty-soda stand in Sarasota, FL.",
  openGraph: {
    title: "Dirty Sara-Soda — Bronx Hanratty",
    description:
      "Real branding for a real business — the launch mark and identity for Dirty Sara-Soda, a family-run mobile dirty-soda stand in Sarasota, FL.",
    url: "/case-study/dirty-sara-soda",
    siteName: "Bronx Hanratty",
    type: "article",
    images: [{ url: "/og/dirty-sara-soda.jpg", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Dirty Sara-Soda — Bronx Hanratty",
    description:
      "Real branding for a real business — the launch mark and identity for Dirty Sara-Soda, a family-run mobile dirty-soda stand in Sarasota, FL.",
    images: ["/og/dirty-sara-soda.jpg"],
  },
};

export default function DirtySaraSodaCaseStudy() {
  return (
    <main className="relative isolate min-h-screen w-full bg-paper text-ink">
      <SmoothScroll />
      <div className="pointer-events-none fixed inset-0 z-0">
        <div aria-hidden className="ambient absolute inset-0" />
        <GridBackdrop />
      </div>
      <SiteHeader />
      <div className="relative z-10">
        <SodaCaseStudy />
        <Footer />
      </div>
    </main>
  );
}
