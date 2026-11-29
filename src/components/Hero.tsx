"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import "./hero.css";

const INTERVAL_MS = 3400;

const SLIDES = [
  { word: "see", domain: "Computer vision", project: "Waste Classification App" },
  { word: "listen", domain: "Speech recognition", project: "AI Assistant" },
  { word: "advise", domain: "Neural networks", project: "Guidance Counselor AI" },
  { word: "stream", domain: "Real-time video", project: "QueueView" },
];

export default function Hero() {
  const [index, setIndex] = useState(0);
  const slide = SLIDES[index];

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(
      () => setIndex((i) => (i + 1) % SLIDES.length),
      INTERVAL_MS
    );
    return () => clearTimeout(timer);
  }, [index]);

  return (
    <section
      className="hero"
      style={{ "--hero-interval": `${INTERVAL_MS}ms` } as React.CSSProperties}
    >
      <div className="hero-glow" aria-hidden="true" />

      <div className="hero-inner">
        <p className="hero-eyebrow hero-rise">DevOps / AI Integration Engineer</p>

        <h1 className="hero-title">
          <span className="visually-hidden">
            I build systems that see, listen, advise, and stream.
          </span>
          <span className="hero-line hero-rise hero-d1" aria-hidden="true">
            I build systems that
          </span>
          <span className="hero-word" key={slide.word} aria-hidden="true">
            {slide.word}.
          </span>
        </h1>

        <Link href="/projects/" className="hero-caption" key={slide.project}>
          <span className="hero-caption-domain">{slide.domain}</span>
          <span className="hero-caption-project">{slide.project}</span>
          <i className="fas fa-arrow-right" aria-hidden="true" />
        </Link>

        <div
          className="hero-segments hero-rise hero-d3"
          role="group"
          aria-label="Featured work"
        >
          {SLIDES.map((s, i) => (
            <button
              key={s.word}
              type="button"
              className={`hero-segment${i === index ? " active" : ""}`}
              aria-label={`Show ${s.project}`}
              aria-current={i === index}
              onClick={() => setIndex(i)}
            >
              <span className="hero-segment-track">
                <span className="hero-segment-fill" />
              </span>
            </button>
          ))}
        </div>
      </div>

      <nav className="hero-nav hero-rise hero-d3" aria-label="Pages">
        <Link href="/about/">About</Link>
        <Link href="/projects/">Projects</Link>
        <Link href="/contact/">Contact</Link>
      </nav>

      <div className="hero-actions hero-rise hero-d4">
        <a className="hero-btn hero-btn-primary" href="mailto:apisankaneshan@gmail.com">
          Email me
        </a>
        <a
          className="hero-btn hero-btn-secondary"
          href="https://www.linkedin.com/in/apisan/"
          target="_blank"
          rel="noopener noreferrer"
        >
          LinkedIn
        </a>
      </div>
    </section>
  );
}
