import { ParticleCanvas } from "./ParticleCanvas";

export function V2Hero() {
  return (
    <section id="hero" className="v2-hero">
      <ParticleCanvas />
      <div className="v2-hero-box">
        <h1 className="v2-hero-title v2-fade">Welcome to Apisan’s Portfolio</h1>
        <p className="v2-hero-tagline v2-fade v2-d1">
          MEng @ UWaterloo | Specializing in AI/ML and Business Management
        </p>
      </div>
      <div className="v2-scroll v2-fade v2-d2">
        <a href="#about" className="v2-scroll-link">
          <span className="v2-mouse" aria-hidden="true">
            <span className="v2-wheel" />
          </span>
          <span className="v2-scroll-text">Scroll Down</span>
        </a>
      </div>
    </section>
  );
}
