"use client";

import { useEffect, useState } from "react";
import "@/styles/hero.css";
import { HERO_INTERVAL_MS, HERO_SLIDES } from "./hero/constants";
import { HeroActions } from "./hero/HeroActions";
import { HeroNav } from "./hero/HeroNav";
import { HeroShowcase } from "./hero/HeroShowcase";

export default function Hero() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(
      () => setIndex((i) => (i + 1) % HERO_SLIDES.length),
      HERO_INTERVAL_MS
    );
    return () => clearTimeout(timer);
  }, [index]);

  return (
    <section
      className="hero"
      style={{ "--hero-interval": `${HERO_INTERVAL_MS}ms` } as React.CSSProperties}
    >
      <div className="hero-glow" aria-hidden="true" />

      <HeroShowcase
        slides={HERO_SLIDES}
        activeIndex={index}
        onSelectSlide={setIndex}
      />

      <HeroNav />
      <HeroActions />
    </section>
  );
}