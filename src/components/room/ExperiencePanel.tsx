"use client";

import React, { useState } from "react";

const RESUME_HREF = "/documents/Apisan%20Kaneshan%20Resume.pdf";
const RESUME_NAME = "Apisan Kaneshan Resume.pdf";

interface Entry {
  kind: "work" | "edu";
  title: string;
  org: string;
  place?: string;
  dates: string;
  points: string[];
}

// Newest first, by start date.
const TIMELINE: Entry[] = [
  {
    kind: "work",
    title: "Product Manager",
    org: "Abnormal AI",
    place: "Remote",
    dates: "May 2026 – Aug. 2026",
    points: [
      "Primary PM for internal notification and email workflows, owning a notification controls product end-to-end",
      "Reverse-engineered the Salesforce sync responsible for email assignment into UML and sequence diagrams",
      "Proposed a Boolean to JSON schema migration which resolved the inbox overflow of 50–100 daily emails for the Go-to-Market team by shipping 2 merged PRs to the production Salesforce sync",
      "Prototyped a self-service notification settings UI in Python and React, de-risking the build ahead for engineering",
      "Built a Claude Code skill to help analyze REST API parity to Product features across 641 capabilities",
    ],
  },
  {
    kind: "edu",
    title: "Master of Engineering, Electrical Computer Engineering",
    org: "University of Waterloo",
    place: "Waterloo, ON",
    dates: "Sep. 2025 – Aug. 2027",
    points: [
      "Specialization: Machine Learning/Artificial Intelligence, Business Leadership",
      "Relevant courses: Intro to Artificial Intelligence, Algorithm Design and Analysis, Management and Leadership",
    ],
  },
  {
    kind: "work",
    title: "Software Engineer",
    org: "Statistics Canada",
    place: "Toronto, ON",
    dates: "Oct. 2024 – Present",
    points: [
      "Led a team of 3 on automated survey creation in a React app, leveraging JavaScript and custom-built algorithms",
      "Secured $150K funding by delivering demos to directors, simplifying technical concepts, and showing impact",
      "Created an Excel-based specification tool which reduced development time of questionnaire creation by 70%",
      "Dockerized and launched all projects onto Kubernetes using Helm and Octopus deploy providing long term CD",
      "Built end-to-end CI systems on GitLab for all projects to ensure long-term maintainability and scalability",
      "Integrated a NLP and LLM into a test automation tool for questionnaires and created feature reports",
    ],
  },
  {
    kind: "work",
    title: "DevOps Engineer",
    org: "Bell",
    place: "Toronto, ON",
    dates: "May 2024 – Aug. 2024",
    points: [
      "Translated legacy Bash scripts to Ansible playbooks, improving maintainability, easing handover to other teams, and reducing the risk of manual errors by standardizing server configurations",
      "Integrated management alarms with Slack for real-time monitoring, so critical alerts reach the team promptly and incident response is faster",
      "Automated infrastructure management with Ansible, improving deployment speed and consistency across multiple Unix servers",
    ],
  },
  {
    kind: "work",
    title: "Software Developer",
    org: "Bell",
    place: "Toronto, ON",
    dates: "May 2023 – Aug. 2023",
    points: [
      "Refactored the inventory systems migration from Django to PyNetbox and PyMongo, accelerating the database migration",
      "Standardized data structures for 6.8k sites and 128k devices, improving data organization for efficient searching",
      "Reduced manual overhead by 10% by developing Python scripts for automated daily execution",
      "Improved overall efficiency by 15% using advanced regex techniques to filter and process large datasets",
    ],
  },
  {
    kind: "work",
    title: "Technical Operations Officer",
    org: "Statistics Canada",
    place: "Remote",
    dates: "Jun. 2022 – Sep. 2022",
    points: [
      "Created an automated corporate training course for an electronic questionnaire development tool using Articulate 360, for presentation to 10 incoming hires",
      "Created 7 progress flowcharts for automated training courses, giving incoming team members a long-lasting guide",
      "Presented weekly progress updates to a team of 6, and exceeded expectations by developing 2 extra training courses",
      "Assisted in peer review of electronic questionnaires and collaborated on training documentation",
    ],
  },
  {
    kind: "edu",
    title: "Bachelor of Engineering, Computer-Software Engineering",
    org: "Toronto Metropolitan University",
    place: "Toronto, ON",
    dates: "Sep. 2021 – Apr. 2025",
    points: [
      "CGPA: 4.09/4.33; Dean’s List (2021-22, 2022-23, 2023-24)",
      "Relevant courses: Data Structures and Algorithms, Intelligent Systems, Computer Vision, Embedded Systems",
    ],
  },
  {
    kind: "work",
    title: "Walmart Associate",
    org: "Walmart",
    dates: "Dec. 2020 – Sep. 2021",
    points: [
      "Worked in multiple positions, including cashier and merchandiser, consistently collaborating with a team to complete tasks",
      "Assisted customers with store and product complaints, and communicated regularly with supervisors and managers",
    ],
  },
  {
    kind: "work",
    title: "Librarian IT Assistant",
    org: "Toronto District School Board",
    place: "Toronto, ON",
    dates: "Nov. 2020 – Jun. 2021",
    points: [
      "Maintained school hardware through quarterly maintenance and troubleshot Microsoft Office, Google Drive and Adobe software for students and teachers",
      "Created 3 online databases in Google Drive for lending Chromebooks, booking library hours and tracking computer maintenance",
      "Assisted 15+ students and staff daily with account information and provided guidance on online learning resources",
    ],
  },
  {
    kind: "edu",
    title: "Ontario Secondary School Diploma",
    org: "L’Amoreaux Collegiate Institute",
    place: "Toronto, ON",
    dates: "Sep. 2017 – Jun. 2021",
    points: [
      "93% average; Information and Communication Technologies SHSM; Honors Certificate of Bilingual Studies (French)",
      "Grade Representative, member of the Junior and Senior Boys Basketball teams, executive member of Operation Smile",
    ],
  },
];

const SKILLS: { label: string; items: string[] }[] = [
  {
    label: "Languages",
    items: ["Python", "Java", "JavaScript", "C", "C++", "SQL", "Bash", "Swift", "HTML", "CSS", "MATLAB", "Perl"],
  },
  {
    label: "Libraries",
    items: ["OpenCV", "TensorFlow", "Hugging Face", "Scikit-learn", "NumPy", "Pandas", "Next.js", "Node.js", "React.js", "FastAPI"],
  },
  {
    label: "DevOps",
    items: ["Git", "CI/CD", "Docker", "Kubernetes", "Octopus", "Helm", "Ansible", "AWS", "GCP", "Azure", "Linux", "Unix", "Visual Studio"],
  },
  {
    label: "Networking & Security",
    items: ["TCP/UDP", "NGINX", "RTMP", "HLS", "SSH tunneling", "RBAC", "LDAP"],
  },
];

export function ExperiencePanel() {
  const [showSkills, setShowSkills] = useState(false);

  return (
    <div className="xp">
      <header className="apps-head">
        <h2 className="apps-title">Experience</h2>
        <p className="apps-sub">Education, engineering, DevOps and product work, from high school to today</p>
      </header>

      <div className="xp-actions xp-rise" style={{ "--i": 0 } as React.CSSProperties}>
        <a className="xp-download" href={RESUME_HREF} download={RESUME_NAME}>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 4v11" />
            <path d="M7 11l5 5 5-5" />
            <path d="M5 20h14" />
          </svg>
          Download Resume
        </a>
        <button
          type="button"
          className="xp-download xp-toggle"
          aria-expanded={showSkills}
          aria-controls="xp-skills"
          onClick={() => setShowSkills((v) => !v)}
        >
          Technical Skills
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
      </div>

      {showSkills && (
        <section id="xp-skills" className="xp-card xp-skills xp-pop">
          <h3 className="xp-label">Technical Skills</h3>
          {SKILLS.map((g) => (
            <div key={g.label} className="xp-group">
              <p className="xp-sub" style={{ marginTop: 0 }}>
                {g.label}
              </p>
              <div className="xp-chips">
                {g.items.map((s) => (
                  <span key={s} className="app-chip">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}

      <div className="xp-timeline">
        {TIMELINE.map((r, i) => (
          <article
            key={r.org + r.title}
            className="xp-item xp-rise"
            style={{ "--i": Math.min(i + 1, 6) } as React.CSSProperties}
          >
            <span className={"xp-dot" + (r.kind === "edu" ? " xp-dot--edu" : "")} aria-hidden="true" />
            <div className="xp-card">
              <div className="xp-head">
                <div>
                  <h3 className="xp-role">{r.title}</h3>
                  <p className="xp-org">
                    {r.kind === "edu" && <span className="xp-kind">Education</span>}
                    <strong>{r.org}</strong>
                    {r.place && <> · {r.place}</>}
                  </p>
                </div>
                <span className="xp-date">{r.dates}</span>
              </div>
              <ul className="xp-points">
                {r.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
