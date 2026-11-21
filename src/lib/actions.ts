/** Pure state transitions. Every function returns a new AppState (or the same one when nothing changes). */
import { DEMO_PROFILES, SEED_ACTIVITIES, SEED_IDEAS } from "./mock-data";
import type { AppState, Connection, Idea, Profile, Role } from "./types";

export const uid = (prefix: string) =>
  `${prefix}-${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-4)}`;

export function initialState(): AppState {
  return {
    version: 1,
    sessionUserId: null,
    accounts: [],
    users: [],
    ideas: SEED_IDEAS,
    connections: [],
    messages: [],
    activities: SEED_ACTIVITIES,
  };
}

export function allPeople(state: AppState): Profile[] {
  return [...state.users, ...DEMO_PROFILES];
}

export function findPerson(state: AppState, id: string): Profile | undefined {
  return state.users.find((u) => u.id === id) ?? DEMO_PROFILES.find((p) => p.id === id);
}

export type SignupInput = {
  name: string;
  email: string;
  password: string;
  role: Role;
  skills: string[];
  location: string;
  interests: string[];
};

export function signup(
  state: AppState,
  input: SignupInput,
  now = Date.now(),
): { state: AppState; error?: string; userId?: string } {
  const email = input.email.trim().toLowerCase();
  if (state.accounts.some((a) => a.email === email)) {
    return { state, error: "An account with this email already exists." };
  }
  if (input.password.length < 6) {
    return { state, error: "Password must be at least 6 characters." };
  }
  const id = uid("user");
  const profile: Profile = {
    id,
    name: input.name.trim(),
    avatar: "",
    role: input.role,
    headline: `${input.role} on VentureLink`,
    about: "",
    skills: input.skills,
    interests: input.interests,
    industry: input.interests[0] ?? "SaaS",
    location: input.location.trim(),
    experienceYears: 1,
    education: [],
    experience: [],
    lookingFor: "",
    contribute: "",
    lookingForCofounder: true,
    joinedAt: now,
  };
  // Two demo founders reach out so new members can try accepting / rejecting right away.
  const welcomeRequests: Connection[] = ["sofia-alvarez", "noah-williams"].map((from, i) => ({
    id: uid("conn"),
    from,
    to: id,
    status: "pending",
    createdAt: now - (i + 1) * 60_000,
    note: i === 0 ? "Saw your profile — keen to swap notes!" : "Would love to chat about co-founding.",
  }));
  return {
    userId: id,
    state: {
      ...state,
      sessionUserId: id,
      accounts: [...state.accounts, { userId: id, email, password: input.password }],
      users: [profile, ...state.users],
      connections: [...welcomeRequests, ...state.connections],
      activities: [
        { id: uid("act"), actorId: id, text: "joined VentureLink", createdAt: now },
        ...state.activities,
      ],
    },
  };
}

export function login(
  state: AppState,
  email: string,
  password: string,
): { state: AppState; error?: string } {
  const acc = state.accounts.find((a) => a.email === email.trim().toLowerCase());
  if (!acc || acc.password !== password) {
    return { state, error: "Incorrect email or password." };
  }
  return { state: { ...state, sessionUserId: acc.userId } };
}

export function logout(state: AppState): AppState {
  return { ...state, sessionUserId: null };
}

export function updateProfile(state: AppState, id: string, patch: Partial<Profile>): AppState {
  return {
    ...state,
    users: state.users.map((u) => (u.id === id ? { ...u, ...patch, id: u.id } : u)),
  };
}

/** Finds the live (non-rejected) connection between two people, in either direction. */
export function findConnection(state: AppState, a: string, b: string): Connection | undefined {
  return state.connections.find(
    (c) =>
      c.status !== "rejected" &&
      ((c.from === a && c.to === b) || (c.from === b && c.to === a)),
  );
}

export type RelationStatus = "self" | "none" | "outgoing" | "incoming" | "connected";

export function relationStatus(state: AppState, me: string | null, other: string): RelationStatus {
  if (!me) return "none";
  if (me === other) return "self";
  const c = findConnection(state, me, other);
  if (!c) return "none";
  if (c.status === "accepted") return "connected";
  return c.from === me ? "outgoing" : "incoming";
}

export function sendRequest(
  state: AppState,
  from: string,
  to: string,
  now = Date.now(),
): { state: AppState; connectionId?: string } {
  if (from === to || findConnection(state, from, to)) return { state };
  const conn: Connection = { id: uid("conn"), from, to, status: "pending", createdAt: now };
  return { state: { ...state, connections: [conn, ...state.connections] }, connectionId: conn.id };
}

export function respondRequest(
  state: AppState,
  connectionId: string,
  accept: boolean,
  now = Date.now(),
): AppState {
  const conn = state.connections.find((c) => c.id === connectionId);
  if (!conn || conn.status !== "pending") return state;
  const next: AppState = {
    ...state,
    connections: state.connections.map((c) =>
      c.id === connectionId ? { ...c, status: accept ? "accepted" : "rejected" } : c,
    ),
  };
  if (!accept) return next;
  return {
    ...next,
    activities: [
      {
        id: uid("act"),
        actorId: conn.to,
        text: "accepted your connection request",
        createdAt: now,
        forUser: conn.from,
      },
      {
        id: uid("act"),
        actorId: conn.from,
        text: "is now connected with you",
        createdAt: now,
        forUser: conn.to,
      },
      ...next.activities,
    ],
  };
}

export function cancelRequest(state: AppState, connectionId: string): AppState {
  return { ...state, connections: state.connections.filter((c) => c.id !== connectionId) };
}

export function connectionsOf(state: AppState, me: string) {
  const mine = state.connections.filter((c) => c.from === me || c.to === me);
  return {
    accepted: mine.filter((c) => c.status === "accepted"),
    incoming: mine.filter((c) => c.status === "pending" && c.to === me),
    outgoing: mine.filter((c) => c.status === "pending" && c.from === me),
  };
}

export const otherSide = (c: Connection, me: string) => (c.from === me ? c.to : c.from);

export function sendMessage(
  state: AppState,
  from: string,
  to: string,
  text: string,
  now = Date.now(),
): AppState {
  const body = text.trim();
  if (!body) return state;
  return {
    ...state,
    messages: [...state.messages, { id: uid("msg"), from, to, text: body, createdAt: now }],
  };
}

export function threadWith(state: AppState, me: string, other: string) {
  return state.messages
    .filter((m) => (m.from === me && m.to === other) || (m.from === other && m.to === me))
    .sort((a, b) => a.createdAt - b.createdAt);
}

export function postIdea(
  state: AppState,
  authorId: string,
  input: Omit<Idea, "id" | "authorId" | "createdAt" | "interested">,
  now = Date.now(),
): AppState {
  const idea: Idea = { ...input, id: uid("idea"), authorId, createdAt: now, interested: [] };
  return {
    ...state,
    ideas: [idea, ...state.ideas],
    activities: [
      { id: uid("act"), actorId: authorId, text: `posted a new idea: ${idea.name}`, createdAt: now },
      ...state.activities,
    ],
  };
}

export function toggleInterest(state: AppState, ideaId: string, userId: string): AppState {
  return {
    ...state,
    ideas: state.ideas.map((i) => {
      if (i.id !== ideaId || i.authorId === userId) return i;
      const has = i.interested.includes(userId);
      return {
        ...i,
        interested: has ? i.interested.filter((x) => x !== userId) : [...i.interested, userId],
      };
    }),
  };
}

export function deleteIdea(state: AppState, ideaId: string, userId: string): AppState {
  return {
    ...state,
    ideas: state.ideas.filter((i) => !(i.id === ideaId && i.authorId === userId)),
  };
}

/** Scores how well two people complement each other: shared interests + different roles + complementary skills. */
export function matchScore(me: Profile, other: Profile): number {
  const lower = (xs: string[]) => xs.map((x) => x.toLowerCase());
  const myInterests = new Set(lower([...me.interests, me.industry]));
  const shared = lower([...other.interests, other.industry]).filter((x) => myInterests.has(x)).length;
  const mySkills = new Set(lower(me.skills));
  const newSkills = lower(other.skills).filter((s) => !mySkills.has(s)).length;
  const roleBonus = me.role !== other.role ? 2 : 0;
  const cofounderBonus = other.lookingForCofounder ? 1 : 0;
  return shared * 3 + Math.min(newSkills, 4) + roleBonus + cofounderBonus;
}

export function profileCompleteness(p: Profile): number {
  const checks = [
    !!p.avatar,
    p.about.length > 20,
    p.skills.length >= 3,
    p.interests.length >= 1,
    p.education.length >= 1,
    p.experience.length >= 1,
    p.lookingFor.length > 0,
    p.contribute.length > 0,
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}
