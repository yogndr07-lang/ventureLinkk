export type Role =
  | "Founder"
  | "Software Engineer"
  | "Designer"
  | "Product Manager"
  | "Growth Marketer"
  | "Data Scientist"
  | "Operations";

export const ROLES: Role[] = [
  "Founder",
  "Software Engineer",
  "Designer",
  "Product Manager",
  "Growth Marketer",
  "Data Scientist",
  "Operations",
];

export const INDUSTRIES = [
  "AI / ML",
  "Fintech",
  "HealthTech",
  "Climate",
  "EdTech",
  "SaaS",
  "Consumer",
  "Marketplaces",
] as const;

export const STAGES = ["Idea", "Validation", "MVP", "Early Traction", "Scaling"] as const;
export type Stage = (typeof STAGES)[number];

export const EXPERIENCE_BUCKETS = [
  { id: "0-2", label: "0–2 years", min: 0, max: 2 },
  { id: "3-5", label: "3–5 years", min: 3, max: 5 },
  { id: "6-10", label: "6–10 years", min: 6, max: 10 },
  { id: "10+", label: "10+ years", min: 11, max: 99 },
] as const;

export type EducationItem = { id: string; school: string; degree: string; year: string };
export type ExperienceItem = { id: string; title: string; company: string; period: string };

export type Profile = {
  id: string;
  name: string;
  avatar: string;
  role: Role;
  headline: string;
  about: string;
  skills: string[];
  interests: string[];
  industry: string;
  location: string;
  experienceYears: number;
  education: EducationItem[];
  experience: ExperienceItem[];
  lookingFor: string;
  contribute: string;
  lookingForCofounder: boolean;
  isDemo?: boolean;
  joinedAt: number;
};

export type Account = { userId: string; email: string; password: string };

export type Idea = {
  id: string;
  authorId: string;
  name: string;
  description: string;
  industry: string;
  skills: string[];
  stage: Stage;
  createdAt: number;
  interested: string[];
};

export type ConnectionStatus = "pending" | "accepted" | "rejected";
export type Connection = {
  id: string;
  from: string;
  to: string;
  status: ConnectionStatus;
  createdAt: number;
  note?: string;
};

export type Message = { id: string; from: string; to: string; text: string; createdAt: number };

export type Activity = {
  id: string;
  actorId: string;
  text: string;
  createdAt: number;
  /** When set, only this user sees the item; otherwise it is a public feed item. */
  forUser?: string;
};

export type AppState = {
  version: 1;
  sessionUserId: string | null;
  accounts: Account[];
  users: Profile[];
  ideas: Idea[];
  connections: Connection[];
  messages: Message[];
  activities: Activity[];
};
