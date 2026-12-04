import type { CSSProperties } from "react";
import { V1Logo } from "./V1Logo";

const HERO_STYLE: CSSProperties = {
  backgroundImage:
    "linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.6)), url(/images/backgroundTech.jpg)",
};

export function V1Hero() {
  return (
    <section className="v1-hero" style={HERO_STYLE}>
      <div className="v1-user">
        <V1Logo />
        <h1 className="v1-name">Apisan Kaneshan</h1>
        <p className="v1-role">Computer Engineering Student</p>
      </div>
      <div className="v1-scroll">
        <a href="#skills" className="v1-scroll-bar" aria-label="Scroll down">
          <span className="v1-scroll-dot" />
        </a>
      </div>
    </section>
  );
}
