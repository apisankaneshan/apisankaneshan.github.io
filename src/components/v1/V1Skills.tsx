import { SKILLS } from "./constants";

export function V1Skills() {
  return (
    <section id="skills" className="v1-skills">
      <div className="v1-container v1-skills-inner">
        <h3 className="v1-heading">My Skills</h3>
        {SKILLS.map((s) => (
          <div key={s.name}>
            <p className="v1-skill-name">{s.name}</p>
            <div
              className="v1-progress"
              role="progressbar"
              aria-label={s.name}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={s.level * 20}
            >
              <div className="v1-progress-bar" style={{ width: s.level * 20 + "%" }}>
                <span aria-hidden="true">
                  {"★".repeat(s.level)}
                  {"☆".repeat(5 - s.level)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
