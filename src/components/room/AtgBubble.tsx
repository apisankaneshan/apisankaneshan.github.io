import React, { forwardRef } from "react";
import { ORBS } from "./constants";

interface AtgBubbleProps {
  shown: boolean;
  zoomed: boolean;
  onSelect: (index: number) => void;
}

export const AtgBubble = forwardRef<HTMLDivElement, AtgBubbleProps>(
  function AtgBubble({ shown, zoomed, onSelect }, ref) {
    const active = shown && !zoomed;

    return (
      <div ref={ref} className="atg-bubble" aria-hidden={!shown}>
        <div className={`atg-card${shown ? " on" : ""}`}>
          Hello! I’m <strong>ATG</strong>. Which part of Apisan’s portfolio would you like to see today?
        </div>
        <div className={`atg-options${active ? " on" : ""}`}>
          {ORBS.map((orb, i) => (
            <button
              key={orb.label}
              type="button"
              className="atg-opt"
              onClick={() => onSelect(i)}
              disabled={!active}
              tabIndex={active ? 0 : -1}
              style={{ "--d": `${0.12 * i}s`, "--c": orb.dot } as React.CSSProperties}
            >
              <span className="atg-dot" />
              {orb.label}
            </button>
          ))}
        </div>
      </div>
    );
  }
);