import { CONTACT_LINKS } from "./constants";
import { V2Icon } from "./V2Icon";

export function V2Footer() {
  return (
    <footer className="v2-footer">
      <div className="v2-container">
        <p className="v2-footer-text">Designed &amp; Built by Apisan Kaneshan</p>
        <div className="v2-social">
          {CONTACT_LINKS.map((l) => (
            <a
              key={l.label}
              className="v2-social-link"
              href={l.href}
              aria-label={l.label}
              {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              <V2Icon name={l.icon} />
            </a>
          ))}
        </div>
        <p className="v2-copyright">
          &copy; {new Date().getFullYear()} Apisan Kaneshan. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
