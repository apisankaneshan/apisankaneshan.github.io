import { V1Entry } from "@/types/v1";

interface V1TimelineProps {
  entries: V1Entry[];
}

export function V1Timeline({ entries }: V1TimelineProps) {
  return (
    <ul className="v1-timeline">
      {entries.map((e) => (
        <li key={e.year + e.title} className="v1-timeline-item">
          <h4 className="v1-timeline-head">
            <span className="v1-year">{e.year}</span> {e.title}
          </h4>
          <p className="v1-timeline-body">
            {e.note}
            {e.details.map((d) => (
              <span key={d.label} className="v1-detail">
                <b>{d.label}</b> - {d.value}
              </span>
            ))}
          </p>
        </li>
      ))}
    </ul>
  );
}
