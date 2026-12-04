import { V1Entry, V1Skill } from "@/types/v1";

export const SKILLS: V1Skill[] = [
  { name: "Coding", level: 4 },
  { name: "Computer Systems Design", level: 5 },
  { name: "Electric Networks", level: 4 },
  { name: "Physics", level: 5 },
  { name: "Math", level: 5 },
];

export const EXPERIENCES: V1Entry[] = [
  {
    year: "2021 -",
    title: "Walmart Associate",
    note: "They called me the milk man.",
    details: [
      { label: "Company", value: "Walmart" },
      { label: "Duration", value: "1 year [2020 to 2021]" },
      { label: "Location", value: "Markham, Ontario" },
    ],
  },
  {
    year: "2021 -",
    title: "IT Librarian Assistant",
    note: "S/o crodie cundari. A fellow GOAT.",
    details: [
      { label: "Company", value: "TDSB" },
      { label: "Duration", value: "1 year [2020 to 2021]" },
      { label: "Location", value: "Scarborough, Ontario" },
    ],
  },
  {
    year: "2022 -",
    title: "Technical Operations Officer",
    note: "Cooled it w/ my homies. Met one of the greatest people to walk this earth.",
    details: [
      { label: "Company", value: "StatsCan" },
      { label: "Duration", value: "4 months [June to September]" },
      { label: "Location", value: "Remote" },
    ],
  },
];

export const EDUCATION: V1Entry[] = [
  {
    year: "Present -",
    title: "Bachelors of Computer Engineering",
    note: "Math x COE courses goated.",
    details: [
      { label: "Grade", value: "4.00 CGPA" },
      { label: "Duration", value: "4 years [2021 to 2025]" },
      { label: "Location", value: "Toronto Metropolitan University" },
    ],
  },
  {
    year: "2021 -",
    title: "Highschool Diploma",
    note: "S/o crodie cundari. A fellow GOAT.",
    details: [
      { label: "Company", value: "TDSB" },
      { label: "Duration", value: "1 year [2020 to 2021]" },
      { label: "Location", value: "Scarborough, Ontario" },
    ],
  },
  {
    year: "2022 -",
    title: "Technical Operations Officer",
    note: "Cooled it w/ my homies. Met one of the greatest people to walk this earth.",
    details: [
      { label: "Company", value: "StatsCan" },
      { label: "Duration", value: "4 months [June to September]" },
      { label: "Location", value: "Remote" },
    ],
  },
];
