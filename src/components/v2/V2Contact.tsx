"use client";

import { useState, type FormEvent } from "react";
import { CONTACT_LINKS, FORM_ENDPOINT, RESUME_HREF, RESUME_NAME } from "./constants";
import { Reveal } from "./Reveal";
import { V2Icon } from "./V2Icon";

type Status = "idle" | "sending" | "sent" | "error";

export function V2Contact() {
  const [status, setStatus] = useState<Status>("idle");

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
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
    <section id="contact" className="v2-section v2-contact">
      <div className="v2-container">
        <Reveal className="v2-section-header">
          <h2 className="v2-section-title">Get In Touch</h2>
          <div className="v2-line is-light" />
          <p className="v2-subtitle is-light">
            Have a question or want to work together? Let’s connect!
          </p>
        </Reveal>

        <div className="v2-contact-grid">
          <Reveal>
            <div className="v2-glass">
              {status === "sent" ? (
                <div className="v2-sent" role="status">
                  <h3 className="v2-form-title">Message sent</h3>
                  <p className="v2-sent-text">Thanks for reaching out. I’ll get back to you soon.</p>
                  <button type="button" className="v2-btn-send is-auto" onClick={() => setStatus("idle")}>
                    Send another
                  </button>
                </div>
              ) : (
                <form onSubmit={onSubmit}>
                  <h3 className="v2-form-title">Send a Message</h3>
                  <div className="v2-field">
                    <label className="v2-label" htmlFor="v2-name">
                      Your Name
                    </label>
                    <input
                      id="v2-name"
                      className="v2-input"
                      type="text"
                      name="name"
                      placeholder="John Doe"
                      autoComplete="name"
                      required
                    />
                  </div>
                  <div className="v2-field">
                    <label className="v2-label" htmlFor="v2-email">
                      Email Address
                    </label>
                    <input
                      id="v2-email"
                      className="v2-input"
                      type="email"
                      name="email"
                      placeholder="john@example.com"
                      autoComplete="email"
                      required
                    />
                  </div>
                  <div className="v2-field">
                    <label className="v2-label" htmlFor="v2-message">
                      Message
                    </label>
                    <textarea
                      id="v2-message"
                      className="v2-input"
                      name="message"
                      rows={4}
                      placeholder="Your message here..."
                      required
                    />
                  </div>
                  <input
                    className="v2-trap"
                    type="text"
                    name="_gotcha"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                  />
                  <button type="submit" className="v2-btn-send" disabled={status === "sending"}>
                    <span>{status === "sending" ? "Sending..." : "Send Message"}</span>
                    <V2Icon name="send" />
                  </button>
                  {status === "error" && (
                    <p className="v2-error" role="alert">
                      Something went wrong sending your message. Please try again, or email me
                      directly.
                    </p>
                  )}
                </form>
              )}
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="v2-info">
              {CONTACT_LINKS.map((l) => (
                <div key={l.label} className="v2-glass v2-info-card">
                  <span className="v2-info-icon">
                    <V2Icon name={l.icon} />
                  </span>
                  <div>
                    <h4 className="v2-info-label">{l.label}</h4>
                    <a
                      className="v2-info-link"
                      href={l.href}
                      {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    >
                      {l.value}
                    </a>
                  </div>
                </div>
              ))}
              <div className="v2-info-actions">
                <a className="v2-btn-outline" href={RESUME_HREF} download={RESUME_NAME}>
                  <V2Icon name="download" />
                  <span>Download Resume</span>
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
