import Link from "next/link";
import { HeroSlide } from "@/types/hero";

interface HeroShowcaseProps {
  slides: HeroSlide[];
  activeIndex: number;
  onSelectSlide: (index: number) => void;
}

export function HeroShowcase({
  slides,
  activeIndex,
  onSelectSlide,
}: HeroShowcaseProps) {
  const slide = slides[activeIndex];

  return (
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
        {slides.map((s, i) => (
          <button
            key={s.word}
            type="button"
            className={`hero-segment${i === activeIndex ? " active" : ""}`}
            aria-label={`Show ${s.project}`}
            aria-current={i === activeIndex}
            onClick={() => onSelectSlide(i)}
          >
            <span className="hero-segment-track">
              <span className="hero-segment-fill" />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}