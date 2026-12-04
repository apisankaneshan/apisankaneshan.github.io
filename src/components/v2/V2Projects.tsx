import { PROJECTS } from "./constants";
import { Reveal } from "./Reveal";
import { V2Icon } from "./V2Icon";

export function V2Projects() {
  return (
    <section id="projects" className="v2-section v2-projects">
      <div className="v2-container">
        <Reveal className="v2-section-header">
          <h2 className="v2-section-title">My Projects</h2>
          <div className="v2-line" />
          <p className="v2-subtitle">A showcase of my work in ML/AI and software engineering</p>
        </Reveal>
        <div className="v2-projects-grid">
          {PROJECTS.map((p, i) => (
            <Reveal key={p.title} delay={i * 0.1}>
              <a className="v2-project" href={p.href} target="_blank" rel="noopener noreferrer">
                <span className="v2-project-icon">
                  <V2Icon name={p.icon} />
                </span>
                <h3 className="v2-project-title">{p.title}</h3>
                <span className="v2-project-tag">{p.tag}</span>
                <p className="v2-project-text">{p.description}</p>
                <span className="v2-stack">
                  {p.stack.map((s) => (
                    <span key={s} className="v2-badge">
                      {s}
                    </span>
                  ))}
                </span>
                <span className="v2-project-more">
                  View on GitHub
                  <V2Icon name="arrow" />
                </span>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
