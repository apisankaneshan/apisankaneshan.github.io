"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { V2Icon } from "./V2Icon";

const LINKS = [
  { label: "About Me", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Contact", href: "#contact" },
];

export function V2Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 100);
    const id = requestAnimationFrame(update);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("scroll", update);
    };
  }, []);

  return (
    <nav className={"v2-nav" + (scrolled ? " is-scrolled" : "")} aria-label="Main">
      <div className="v2-nav-inner">
        <a className="v2-brand" href="#top" onClick={() => setOpen(false)}>
          APISAN KANESHAN
        </a>
        <button
          type="button"
          className="v2-nav-toggle"
          aria-label="Toggle navigation"
          aria-expanded={open}
          aria-controls="v2-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <V2Icon name={open ? "close" : "menu"} />
        </button>
        <div id="v2-menu" className={"v2-nav-menu" + (open ? " is-open" : "")}>
          <ul className="v2-nav-links">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a className="v2-nav-link" href={l.href} onClick={() => setOpen(false)}>
                  {l.label.toUpperCase()}
                </a>
              </li>
            ))}
            <li>
              <Link className="v2-nav-link" href="/">
                CURRENT SITE
                <V2Icon name="arrow" />
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}
