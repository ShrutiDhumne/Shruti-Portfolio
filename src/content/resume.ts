/**
 * Single source of truth for every piece of résumé content on the site.
 * Sections read from here; nothing hard-codes copy in JSX.
 *
 * THE RULE: nothing appears here that the résumé or the project code does not
 * support. An invented line is one Shruti would have to defend in an interview.
 * The projects live in projects.ts and follow the same rule.
 *
 * The phone number is deliberately absent: removed at Shruti's request.
 */

export const profile = {
  name: "Shruti Dhumne",
  role: "AI and backend developer",
  location: "Pune, India",
  email: "shrutidhumne29@gmail.com",
  /** where calls are booked: shown inside the site at /call/ */
  calendly: "https://calendly.com/shrutidhumne29/30min",
  linkedin: "https://www.linkedin.com/in/shruti-dhumne",
  linkedinLabel: "linkedin.com/in/shruti-dhumne",
  summary:
    "I build the trackers, inboxes, schedulers and agents that take repetitive work off people’s plates.",
  availability: "Seeking challenging roles to build high-impact systems at scale",
};

export type Role = {
  id: string;
  company: string;
  title: string;
  period: string;
  current: boolean;
  blurb: string;
  highlights: string[];
};

export const experience: Role[] = [
  {
    id: "etherwise",
    company: "Etherwise",
    title: "AI and backend developer",
    period: "December 2024 to now",
    current: true,
    blurb: "I build AI products from the first sketch to the running system, and work with clients directly to work out what they need.",
    highlights: [
      "Built the Ad Attribution Platform and Automatic Ads, both under Work.",
      "Built and look after more than 20 AI voice agents.",
      "Put more than 150 automation workflows into use.",
      "Help junior engineers and keep projects on time.",
    ],
  },
  {
    id: "veritas",
    company: "Veritas Technologies",
    title: "Associate software engineer",
    period: "January 2024 to November 2024",
    current: false,
    blurb: "I used machine learning to save developers time, and rebuilt the reports the release team read every day.",
    highlights: [],
  },
];

/** Veritas results, as the résumé states them. */
export const results = [
  { value: "87%", text: "accuracy when predicting which tests a code change would break" },
  { value: "28%", text: "fewer daily test failures once developers ran those tests first" },
  { value: "89%", text: "accuracy matching a failure in the logs to a known defect" },
  { value: "10 → 1", text: "eight to ten daily report emails became a single report" },
];

export type Education = {
  id: string;
  institution: string;
  qualification: string;
  field: string;
  period: string;
  score: string;
  scoreLabel: string;
};

export const education: Education[] = [
  {
    id: "btech",
    institution: "MIT Academy of Engineering, Pune",
    qualification: "Bachelor of Technology",
    field: "Computer Engineering",
    period: "2020 to 2023",
    score: "9.64",
    scoreLabel: "CGPA",
  },
  {
    id: "diploma",
    institution: "Government Polytechnic, Ahmednagar",
    qualification: "Diploma",
    field: "Computer Technology",
    period: "2017 to 2020",
    score: "92.46%",
    scoreLabel: "Percentage",
  },
];

export type Achievement = {
  id: string;
  title: string;
  placement: string;
  date: string;
  note: string;
};

export const achievements: Achievement[] = [
  {
    id: "sih",
    title: "Smart India Hackathon",
    placement: "1st",
    date: "August 2022",
    note: "First place in the national hackathon run by the Government of India.",
  },
  {
    id: "datathon",
    title: "Datathon",
    placement: "1st",
    date: "March 2022",
    note: "First place in a data science and modelling contest.",
  },
];
