"use client";

import React, { useState } from "react";

const FORM_ENDPOINT = "https://formspree.io/f/xknawpar";

type Status = "idle" | "sending" | "sent" | "error";

interface ContactLink {
  label: string;
  value: string;
  href: string;
  external: boolean;
  icon: React.ReactNode;
}

const LINKS: ContactLink[] = [
  {
    label: "Email",
    value: "apisankaneshan@gmail.com",
    href: "mailto:apisankaneshan@gmail.com",
    external: false,
    icon: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M3 7l9 6 9-6" />
      </>
    ),
  },
];

function Icon({ children }: { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

export function ContactPanel() {
  const [status, setStatus] = useState<Status>("idle");

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    const form = e.currentTarget;
    setStatus("sending");
    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        form.reset();
        setStatus("sent");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="contact-panel">
      <header className="apps-head">
        <h2 className="apps-title">Get In Touch</h2>
        <p className="apps-sub">Have a question or want to work together? Let’s connect!</p>
      </header>

      <div className="contact-grid">
        <div className="contact-card contact-form-card" style={{ "--i": 0 } as React.CSSProperties}>
          {status === "sent" ? (
            <div className="contact-sent" role="status">
              <span className="app-orb" aria-hidden="true">
                <Icon>
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </Icon>
              </span>
              <h3 className="contact-sent-title">Message sent</h3>
              <p className="contact-sent-text">Thanks for reaching out. I’ll get back to you soon.</p>
              <button type="button" className="contact-submit" onClick={() => setStatus("idle")}>
                Send another
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit}>
              <h3 className="contact-form-title">Send a Message</h3>
              <div className="contact-field">
                <label htmlFor="contact-name">Your Name</label>
                <input
                  id="contact-name"
                  className="contact-input"
                  type="text"
                  name="name"
                  placeholder="John Doe"
                  autoComplete="name"
                  required
                />
              </div>
              <div className="contact-field">
                <label htmlFor="contact-email">Email Address</label>
                <input
                  id="contact-email"
                  className="contact-input"
                  type="email"
                  name="email"
                  placeholder="john@example.com"
                  autoComplete="email"
                  required
                />
              </div>
              <div className="contact-field">
                <label htmlFor="contact-message">Message</label>
                <textarea
                  id="contact-message"
                  className="contact-input"
                  name="message"
                  rows={4}
                  placeholder="Your message here..."
                  required
                />
              </div>
              <input
                className="contact-trap"
                type="text"
                name="_gotcha"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
              />
              <button type="submit" className="contact-submit" disabled={status === "sending"}>
                {status === "sending" ? "Sending..." : "Send Message"}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 3L10 14" />
                  <path d="M21 3l-7 18-4-7-7-4z" />
                </svg>
              </button>
              {status === "error" && (
                <p className="contact-error" role="alert">
                  Something went wrong sending your message. Please try again, or email me directly.
                </p>
              )}
            </form>
          )}
        </div>

        <div className="contact-side">
          {LINKS.map((l, i) => (
            <a
              key={l.label}
              className="contact-card contact-link"
              href={l.href}
              {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              style={{ "--i": i + 1 } as React.CSSProperties}
            >
              <span className="app-orb" aria-hidden="true">
                <Icon>{l.icon}</Icon>
              </span>
              <span>
                <span className="contact-link-label">{l.label}</span>
                <span className="contact-link-value">{l.value}</span>
              </span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
