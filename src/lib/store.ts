import { useMemo, useSyncExternalStore } from "react";
import { toast } from "sonner";
import * as A from "./actions";
import { AUTO_REPLIES, DEMO_PROFILES } from "./mock-data";
import type { AppState, Profile } from "./types";

const KEY = "venturelink:v1";
const SERVER_STATE = A.initialState();
let state: AppState = SERVER_STATE;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (parsed.version === 1) state = parsed;
    }
  } catch {
    /* corrupted storage: start fresh */
  }
}

function set(next: AppState) {
  if (next === state) return;
  state = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    toast.error("Couldn't save — your browser storage may be full.");
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  load();
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY && e.newValue) {
      state = JSON.parse(e.newValue) as AppState;
      listeners.forEach((fn) => fn());
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

const getSnapshot = () => {
  load();
  return state;
};
const getServerSnapshot = () => SERVER_STATE;

export function useAppState() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function useCurrentUser(): Profile | null {
  const s = useAppState();
  return useMemo(
    () => (s.sessionUserId ? (s.users.find((u) => u.id === s.sessionUserId) ?? null) : null),
    [s.sessionUserId, s.users],
  );
}

export function usePeople() {
  const s = useAppState();
  return useMemo(() => A.allPeople(s), [s]);
}

const isDemo = (id: string) => DEMO_PROFILES.some((p) => p.id === id);
const nameOf = (id: string) => A.findPerson(state, id)?.name ?? "Someone";

export const store = {
  signup(input: A.SignupInput) {
    const r = A.signup(state, input);
    set(r.state);
    return r.error;
  },
  login(email: string, password: string) {
    const r = A.login(state, email, password);
    set(r.state);
    return r.error;
  },
  logout() {
    set(A.logout(state));
  },
  updateProfile(patch: Partial<Profile>) {
    if (!state.sessionUserId) return;
    set(A.updateProfile(state, state.sessionUserId, patch));
  },
  connect(to: string) {
    const me = state.sessionUserId;
    if (!me) return;
    const r = A.sendRequest(state, me, to);
    set(r.state);
    if (!r.connectionId) return;
    toast.success(`Request sent to ${nameOf(to)}`);
    // Demo founders respond on their own so the flow feels alive.
    if (isDemo(to)) {
      const id = r.connectionId;
      window.setTimeout(() => {
        const c = state.connections.find((x) => x.id === id);
        if (!c || c.status !== "pending") return;
        set(A.respondRequest(state, id, true));
        toast(`${nameOf(to)} accepted your request`, { description: "You can now message each other." });
      }, 3500);
    }
  },
  respond(connectionId: string, accept: boolean) {
    const c = state.connections.find((x) => x.id === connectionId);
    set(A.respondRequest(state, connectionId, accept));
    if (c) toast(accept ? `You're now connected with ${nameOf(c.from)}` : "Request declined");
  },
  cancel(connectionId: string) {
    set(A.cancelRequest(state, connectionId));
    toast("Request withdrawn");
  },
  message(to: string, text: string) {
    const me = state.sessionUserId;
    if (!me) return;
    set(A.sendMessage(state, me, to, text));
    if (isDemo(to)) {
      const count = A.threadWith(state, me, to).filter((m) => m.from === to).length;
      const reply = AUTO_REPLIES[count % AUTO_REPLIES.length] ?? AUTO_REPLIES[0]!;
      window.setTimeout(() => {
        if (state.sessionUserId !== me) return;
        set(A.sendMessage(state, to, me, reply));
      }, 1800);
    }
  },
  postIdea(input: Parameters<typeof A.postIdea>[2]) {
    if (!state.sessionUserId) return;
    set(A.postIdea(state, state.sessionUserId, input));
    toast.success("Idea published");
  },
  toggleInterest(ideaId: string) {
    if (!state.sessionUserId) return;
    const before = state.ideas.find((i) => i.id === ideaId)?.interested.includes(state.sessionUserId);
    set(A.toggleInterest(state, ideaId, state.sessionUserId));
    toast(before ? "Removed your interest" : "The founder will see you're interested");
  },
  deleteIdea(ideaId: string) {
    if (!state.sessionUserId) return;
    set(A.deleteIdea(state, ideaId, state.sessionUserId));
    toast("Idea removed");
  },
};
