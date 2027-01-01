import { SiteHeader } from "@/components/SiteHeader";
import { GridBackdrop } from "@/components/GridBackdrop";
import { IntroOverlay } from "@/components/IntroOverlay";
import { Hero } from "@/components/Hero";
import { InTheNews } from "@/components/InTheNews";
import { ToolStack } from "@/components/ToolStack";
import { IpodSection } from "@/components/ipod/IpodSection";
import { Works } from "@/components/Works";
import { Archive } from "@/components/Archive";
import { ArchivePiece } from "@/components/ArchivePiece";
import { ExperiencePiece } from "@/components/ExperiencePiece";
import { About } from "@/components/About";
import { Footer } from "@/components/Footer";
import { SmoothScroll } from "@/components/SmoothScroll";

export default function Home() {
  return (
    <main className="relative isolate min-h-screen w-full bg-paper text-ink">
      <IntroOverlay />
      <SmoothScroll />

      {/* Persistent grid lines across the whole page, over a soft colour field
          that keeps the paper from reading as a flat fill */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div aria-hidden className="ambient absolute inset-0" />
        <GridBackdrop />
      </div>

      <SiteHeader />

      <div className="relative z-10">
        <Hero />
        <InTheNews />
        <ToolStack />
        <IpodSection />
        <Works />
        <Archive />
        <ArchivePiece />
        <ExperiencePiece />
        <About />
        <Footer />
      </div>
    </main>
  );
}
