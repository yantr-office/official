import { Suspense } from "react";
import dynamic from "next/dynamic";
import { MotionConfig } from "framer-motion";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Footer from "@/components/Footer";
import SmoothAnchors from "@/components/SmoothAnchors";

function SectionFallback({ label }: { label: string }) {
  return (
    <div
      aria-label={`${label} loading`}
      aria-busy="true"
      className="mx-auto max-w-6xl animate-pulse px-6 py-24 sm:py-32"
    >
      <div className="mx-auto h-4 w-32 rounded-full bg-[#0052CC]/10" />
      <div className="mx-auto mt-6 h-10 max-w-2xl rounded-2xl bg-[#172B4D]/10" />
      <div className="mx-auto mt-4 h-4 max-w-xl rounded-full bg-[#172B4D]/5" />
    </div>
  );
}

// Below-fold sections stream in asynchronously so the first paint stays
// fast and scrolling stays smooth — each chunk hydrates independently.
const About = dynamic(() => import("@/components/About"), {
  ssr: true,
  loading: () => <SectionFallback label="About" />,
});
const NeuralLink = dynamic(() => import("@/components/NeuralLink"), {
  ssr: true,
  loading: () => <SectionFallback label="Neural" />,
});
const Services = dynamic(() => import("@/components/Services"), {
  ssr: true,
  loading: () => <SectionFallback label="Services" />,
});
const Pricing = dynamic(() => import("@/components/Pricing"), {
  ssr: true,
  loading: () => <SectionFallback label="Pricing" />,
});
const Approach = dynamic(() => import("@/components/Approach"), {
  ssr: true,
  loading: () => <SectionFallback label="Approach" />,
});
const CtaBand = dynamic(() => import("@/components/CtaBand"), {
  ssr: true,
  loading: () => <SectionFallback label="Call to action" />,
});
const Contact = dynamic(() => import("@/components/Contact"), {
  ssr: true,
  loading: () => <SectionFallback label="Contact" />,
});

export default function Home() {
  return (
    <MotionConfig reducedMotion="user">
      <SmoothAnchors />
      <Navbar />
      <main className="flex-1">
        <Hero />
        <Suspense fallback={<SectionFallback label="Content" />}>
          <About />
          <NeuralLink />
          <Services />
          <Pricing />
          <Approach />
          <CtaBand />
          <Contact />
        </Suspense>
      </main>
      <Footer />
    </MotionConfig>
  );
}
