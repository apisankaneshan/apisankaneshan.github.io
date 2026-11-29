"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const links = [
  { href: "/about", label: "ABOUT ME" },
  { href: "/projects", label: "PROJECTS" },
  { href: "/contact", label: "CONTACT" },
];

const normalize = (path: string) => path.replace(/\/+$/, "") || "/";

export default function Navbar() {
  const pathname = normalize(usePathname());
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 100);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const close = () => setOpen(false);
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  return (
    <div className="nav-bar">
      <nav className={`navbar navbar-expand-lg${scrolled ? " scrolled" : ""}`}>
        <div className="container-fluid">
          <Link className="navbar-brand" href="/" onClick={close}>
            APISAN KANESHAN
          </Link>
          <button
            className="navbar-toggler"
            type="button"
            aria-controls="navbarNav"
            aria-expanded={open}
            aria-label="Toggle navigation"
            onClick={() => setOpen((o) => !o)}
          >
            <i className="fas fa-bars" aria-hidden="true" />
          </button>
          <div
            className={`collapse navbar-collapse${open ? " show" : ""}`}
            id="navbarNav"
          >
            <ul className="navbar-nav ms-auto">
              {links.map((link) => (
                <li className="nav-item" key={link.href}>
                  <Link
                    className={`nav-link${isActive(link.href) ? " active" : ""}`}
                    href={link.href}
                    aria-current={isActive(link.href) ? "page" : undefined}
                    onClick={close}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </nav>
    </div>
  );
}
