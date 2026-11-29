"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function SiteBack() {
  const pathname = usePathname();
  if (pathname === "/") return null;

  return (
    <Link href="/" className="back-link">
      <i className="fas fa-arrow-left" aria-hidden="true" />
      <span>Apisan Kaneshan</span>
    </Link>
  );
}
