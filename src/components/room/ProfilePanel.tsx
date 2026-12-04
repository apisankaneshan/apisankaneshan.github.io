"use client";

import React, { useState } from "react";
import Image from "next/image";

const PHOTO_SRC = "/images/about-me-pic.jpg";
const RESUME_HREF = "/documents/Apisan%20Kaneshan%20Resume.pdf";
const RESUME_NAME = "Apisan Kaneshan Resume.pdf";

interface ProfileLink {
  label: string;
  value: string;
  href: string;
  external: boolean;
  download?: string;
  icon: React.ReactNode;
}

const LINKS: ProfileLink[] = [
  {
    label: "GitHub",
    value: "github.com/apisankaneshan",
    href: "https://github.com/apisankaneshan",
    external: true,
    icon: (
      <>
        <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
        <path d="M9 18c-4.51 2-5-2-7-2" />
      </>
    ),
  },
  {
    label: "LinkedIn",
    value: "linkedin.com/in/apisan",
    href: "https://www.linkedin.com/in/apisan/",
    external: true,
    icon: (
      <>
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
      </>
    ),
  },
  {
    label: "Resume",
    value: "Download PDF",
    href: RESUME_HREF,
    external: false,
    download: RESUME_NAME,
    icon: (
      <>
        <path d="M12 4v11" />
        <path d="M7 11l5 5 5-5" />
        <path d="M5 20h14" />
      </>
    ),
  },
];

export function ProfilePanel() {
  const [photoFailed, setPhotoFailed] = useState(false);

  return (
    <div className="pf">
      <header className="apps-head">
        <h2 className="apps-title">Profile</h2>
        <p className="apps-sub">MEng @ UWaterloo | Specializing in AI/ML and Business Management</p>
      </header>

      <div className="pf-card pf-about" style={{ "--i": 0 } as React.CSSProperties}>
        <div className="pf-photo">
          {photoFailed ? (
            <span className="pf-initials" aria-hidden="true">
              AK
            </span>
          ) : (
            <Image
              className="pf-photo-img"
              src={PHOTO_SRC}
              alt="Apisan Kaneshan"
              width={400}
              height={400}
              onError={() => setPhotoFailed(true)}
            />
          )}
        </div>
        <div>
          <p className="pf-lead">
            Hi, I’m Apisan! I am currently a MEng student at the University of Waterloo
            specializing in ML/AI and Business Leadership.
          </p>
          <p className="pf-text">
            I look for opportunities where I can use my skill set to innovate and create AI tools
            to make work easier.
          </p>
          <p className="pf-text">
            In my free time I like to read, play sports, build new projects using the new skills I
            am constantly developing, and help out around the community where I can.
          </p>
          <p className="pf-text">
            Check out my work in the Apps orb, or get in touch through Contact.
          </p>
        </div>
      </div>

      <div className="pf-links">
        {LINKS.map((l, i) => (
          <a
            key={l.label}
            className="pf-card pf-link"
            href={l.href}
            {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            {...(l.download ? { download: l.download } : {})}
            style={{ "--i": i + 1 } as React.CSSProperties}
          >
            <span className="app-orb" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {l.icon}
              </svg>
            </span>
            <span>
              <span className="pf-link-label">{l.label}</span>
              <span className="pf-link-value">{l.value}</span>
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}
