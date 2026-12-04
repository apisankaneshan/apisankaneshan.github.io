import type { Metadata } from "next";
import "@/styles/v2.css";
import { V2About } from "@/components/v2/V2About";
import { V2Contact } from "@/components/v2/V2Contact";
import { V2Footer } from "@/components/v2/V2Footer";
import { V2Hero } from "@/components/v2/V2Hero";
import { V2Nav } from "@/components/v2/V2Nav";
import { V2Projects } from "@/components/v2/V2Projects";

export const metadata: Metadata = {
  title: "Apisan Kaneshan | ML/AI Engineer",
  description:
    "Portfolio of Apisan Kaneshan, MEng student at the University of Waterloo specializing in AI/ML and business leadership.",
};

export default function V2Page() {
  return (
    <div className="v2" id="top">
      <V2Nav />
      <main>
        <V2Hero />
        <V2About />
        <V2Projects />
        <V2Contact />
      </main>
      <V2Footer />
    </div>
  );
}
