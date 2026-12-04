import React from "react";

interface Project {
  title: string;
  tag: string;
  blurb: string;
  stack: string[];
  href: string;
  icon: React.ReactNode;
}

const PROJECTS: Project[] = [
  {
    title: "QueueView",
    tag: "Live Streaming Application",
    blurb:
      "A live streaming application built with a focus on real-time video processing and scalable cloud infrastructure.",
    stack: ["Node.js", "C", "Python", "FFMPEG", "AWS"],
    href: "https://github.com/queueviewDevs",
    icon: (
      <>
        <rect x="3" y="6" width="12" height="12" rx="2" />
        <path d="M15 10l6-3v10l-6-3z" />
      </>
    ),
  },
  {
    title: "Waste Classification App",
    tag: "Computer Vision",
    blurb:
      "A computer vision application that classifies waste materials to promote proper recycling and waste management.",
    stack: ["Python", "OpenCV", "TensorFlow"],
    href: "https://github.com/apisankaneshan/Waste_Classification_App",
    icon: (
      <>
        <path d="M20 12a8 8 0 0 0-14-5.3L4 9" />
        <path d="M4 4v5h5" />
        <path d="M4 12a8 8 0 0 0 14 5.3L20 15" />
        <path d="M20 20v-5h-5" />
      </>
    ),
  },
  {
    title: "AI Assistant",
    tag: "Speech Recognition",
    blurb:
      "An intelligent voice-enabled AI assistant featuring speech-to-text and text-to-speech capabilities.",
    stack: ["STT/TTS", "NLP", "Python"],
    href: "https://github.com/apisankaneshan/AI_Assistant",
    icon: (
      <>
        <rect x="9" y="3" width="6" height="11" rx="3" />
        <path d="M5 11a7 7 0 0 0 14 0" />
        <path d="M12 18v3" />
      </>
    ),
  },
  {
    title: "Guidance Counselor AI",
    tag: "Neural Networks",
    blurb:
      "An AI-powered guidance counselor that provides personalized school recommendations using neural networks.",
    stack: ["TensorFlow", "Llama 3.2", "React.js", "Node.js"],
    href: "https://github.com/apisankaneshan/TGP-School-Recommendation-NN",
    icon: (
      <>
        <path d="M2 9l10-5 10 5-10 5z" />
        <path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5" />
      </>
    ),
  },
];

export function AppsPanel() {
  return (
    <div className="apps">
      <header className="apps-head">
        <h2 className="apps-title">Apps</h2>
        <p className="apps-sub">A showcase of my work in ML/AI and software engineering</p>
      </header>
      <div className="apps-grid">
        {PROJECTS.map((p, i) => (
          <a
            key={p.title}
            className="app-card"
            href={p.href}
            target="_blank"
            rel="noopener noreferrer"
            style={{ "--i": i } as React.CSSProperties}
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
                {p.icon}
              </svg>
            </span>
            <h3 className="app-name">{p.title}</h3>
            <span className="app-tag">{p.tag}</span>
            <p className="app-blurb">{p.blurb}</p>
            <span className="app-stack">
              {p.stack.map((s) => (
                <span key={s} className="app-chip">
                  {s}
                </span>
              ))}
            </span>
            <span className="app-link">
              View on GitHub
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M3 8h10M9 4l4 4-4 4"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}
