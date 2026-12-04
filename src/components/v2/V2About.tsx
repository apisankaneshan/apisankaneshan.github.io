import { Reveal } from "./Reveal";
import { V2Photo } from "./V2Photo";

export function V2About() {
  return (
    <section id="about" className="v2-section v2-about">
      <div className="v2-container">
        <Reveal className="v2-section-header">
          <h2 className="v2-section-title">About Me</h2>
          <div className="v2-line" />
        </Reveal>
        <div className="v2-about-grid">
          <Reveal className="v2-photo-col">
            <V2Photo />
          </Reveal>
          <Reveal delay={0.1}>
            <p className="v2-lead">
              Hi, I’m Apisan! I am currently a MEng student at the University of Waterloo
              specializing in ML/AI and Business Leadership.
            </p>
            <p className="v2-para">
              I look for opportunities where I can use my skill set to innovate and create AI tools
              to make work easier.
            </p>
            <p className="v2-para">
              In my free time I like to read, play sports, build new projects using the new skills I
              am constantly developing, and help out around the community where I can.
            </p>
            <p className="v2-para">
              Check out my projects below or use the contact form to get in touch!
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
