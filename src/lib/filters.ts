import { EXPERIENCE_BUCKETS, type Idea, type Profile } from "./types";

export type PeopleFilters = {
  q: string;
  skills: string[];
  industry: string;
  location: string;
  experience: string;
  role: string;
  cofounderOnly: boolean;
};

export const EMPTY_PEOPLE_FILTERS: PeopleFilters = {
  q: "",
  skills: [],
  industry: "",
  location: "",
  experience: "",
  role: "",
  cofounderOnly: false,
};

const norm = (s: string) => s.toLowerCase().trim();

export function filterPeople(people: Profile[], f: PeopleFilters): Profile[] {
  const q = norm(f.q);
  const bucket = EXPERIENCE_BUCKETS.find((b) => b.id === f.experience);
  return people.filter((p) => {
    if (q) {
      const hay = norm(
        [p.name, p.headline, p.about, p.role, p.location, p.industry, ...p.skills, ...p.interests].join(" "),
      );
      if (!q.split(/\s+/).every((word) => hay.includes(word))) return false;
    }
    if (f.skills.length) {
      const have = new Set(p.skills.map(norm));
      if (!f.skills.every((s) => have.has(norm(s)))) return false;
    }
    if (f.industry && norm(p.industry) !== norm(f.industry) && !p.interests.map(norm).includes(norm(f.industry)))
      return false;
    if (f.location && !norm(p.location).includes(norm(f.location))) return false;
    if (bucket && (p.experienceYears < bucket.min || p.experienceYears > bucket.max)) return false;
    if (f.role && p.role !== f.role) return false;
    if (f.cofounderOnly && !p.lookingForCofounder) return false;
    return true;
  });
}

export type IdeaFilters = { q: string; industry: string; stage: string };

export function filterIdeas(ideas: Idea[], f: IdeaFilters): Idea[] {
  const q = norm(f.q);
  return ideas.filter((i) => {
    if (q && !norm([i.name, i.description, i.industry, ...i.skills].join(" ")).includes(q)) return false;
    if (f.industry && i.industry !== f.industry) return false;
    if (f.stage && i.stage !== f.stage) return false;
    return true;
  });
}
