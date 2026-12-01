import React from "react";
import { ORBS } from "./constants";

const ORB_ICONS: React.ReactNode[] = [
  <>
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
    <path d="M14 3v5h5" />
    <path d="M9 13h6" />
    <path d="M9 17h6" />
  </>,
  <>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </>,
  <>
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    <path d="M8 9h8" />
    <path d="M8 13h5" />
  </>,
  <>
    <path d="M4 17l6-6-6-6" />
    <path d="M12 19h8" />
  </>,
];

interface OrbOverlaysProps {
  itemRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
}

export function OrbOverlays({ itemRefs }: OrbOverlaysProps) {
  return (
    <div aria-hidden="true">
      {ORBS.map((orb, i) => (
        <div
          key={orb.label}
          ref={(el) => {
            itemRefs.current[i] = el;
          }}
          className="orb-item"
        >
          <svg
            className="orb-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {ORB_ICONS[i]}
          </svg>
          <span className="orb-label">{orb.label}</span>
        </div>
      ))}
    </div>
  );
}