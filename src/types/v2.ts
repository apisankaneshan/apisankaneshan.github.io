export type V2IconName =
  | "video"
  | "recycle"
  | "mic"
  | "cap"
  | "mail"
  | "github"
  | "linkedin"
  | "download"
  | "arrow"
  | "send"
  | "menu"
  | "close";

export interface V2Project {
  title: string;
  tag: string;
  description: string;
  stack: string[];
  href: string;
  icon: V2IconName;
}

export interface V2Link {
  label: string;
  value: string;
  href: string;
  external: boolean;
  icon: V2IconName;
}
