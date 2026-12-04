"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { OrbSplashState } from "@/types/room";
import { AppsPanel } from "./AppsPanel";
import { ContactPanel } from "./ContactPanel";
import { ExperiencePanel } from "./ExperiencePanel";
import { ProfilePanel } from "./ProfilePanel";
import { ORBS } from "./constants";

interface OrbSplashProps {
  splash: OrbSplashState;
  onClosed: () => void;
}

export function OrbSplash({ splash, onClosed }: OrbSplashProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [closing, setClosing] = useState(false);
  const orb = ORBS[splash.index];

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const r = Math.hypot(
      Math.max(splash.x, el.offsetWidth - splash.x),
      Math.max(splash.y, el.offsetHeight - splash.y)
    );
    el.style.setProperty("--r", `${Math.ceil(r)}px`);
  }, [splash.x, splash.y]);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  const close = useCallback(() => {
    if (closing) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onClosed();
      return;
    }
    setClosing(true);
  }, [closing, onClosed]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  const onAnimationEnd = (e: React.AnimationEvent<HTMLDivElement>) => {
    if (closing && e.animationName === "orb-splash-out") onClosed();
  };

  return (
    <div
      ref={rootRef}
      className={`orb-splash${closing ? " is-closing" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label={orb.label}
      data-orb={orb.label}
      style={
        {
          "--c": orb.dot,
          "--x": `${splash.x}px`,
          "--y": `${splash.y}px`,
        } as React.CSSProperties
      }
      onAnimationEnd={onAnimationEnd}
    >
      <div className="orb-splash-body">
        {orb.label === "Apps" && <AppsPanel />}
        {orb.label === "Contact" && <ContactPanel />}
        {orb.label === "Profile" && <ProfilePanel />}
        {orb.label === "Experience" && <ExperiencePanel />}
      </div>
      <button ref={closeRef} type="button" className="orb-splash-close" onClick={close}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M13 8H3M7 4L3 8l4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Back
      </button>
    </div>
  );
}
