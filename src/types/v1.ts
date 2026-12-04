export interface V1Skill {
  name: string;
  /** 1 to 5 stars. */
  level: number;
}

export interface V1Detail {
  label: string;
  value: string;
}

export interface V1Entry {
  year: string;
  title: string;
  note: string;
  details: V1Detail[];
}
