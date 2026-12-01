import Link from "next/link";
import { HERO_NAV_LINKS } from "./constants";

export function HeroNav() {
  return (
    <nav className="hero-nav hero-rise hero-d3" aria-label="Pages">
      {HERO_NAV_LINKS.map((link) => (
        <Link key={link.href} href={link.href}>
          {link.label}
        </Link>
      ))}
    </nav>
  );
}