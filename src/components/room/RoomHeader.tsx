"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const VERSIONS = [
  { label: "Version 2", href: "/v2/" },
  { label: "Version 1", href: "/v1/" },
];

export function RoomHeader() {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <p className="room-name">Apisan Kaneshan</p>
      <div ref={wrapRef} className="room-older-wrap">
        <button
          ref={buttonRef}
          type="button"
          className="room-older"
          aria-expanded={open}
          aria-controls="room-older-menu"
          onClick={() => setOpen((v) => !v)}
        >
          Older website versions
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M4 6l4 4 4-4"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        {open && (
          <ul id="room-older-menu" className="room-older-menu">
            {VERSIONS.map((v) => (
              <li key={v.href}>
                <Link href={v.href} onClick={() => setOpen(false)}>
                  {v.label}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
