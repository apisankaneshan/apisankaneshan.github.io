import { EDUCATION, EXPERIENCES } from "./constants";
import { V1Timeline } from "./V1Timeline";

export function V1Resume() {
  return (
    <section id="resume" className="v1-resume">
      <div className="v1-container v1-resume-grid">
        <div>
          <h3 className="v1-heading">My Experiences</h3>
          <V1Timeline entries={EXPERIENCES} />
        </div>
        <div>
          <h3 className="v1-heading">My Education</h3>
          <V1Timeline entries={EDUCATION} />
        </div>
      </div>
    </section>
  );
}
