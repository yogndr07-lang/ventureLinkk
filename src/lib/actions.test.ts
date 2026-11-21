import { describe, expect, it } from "vitest";
import * as A from "./actions";
import { filterPeople, EMPTY_PEOPLE_FILTERS } from "./filters";
import { DEMO_PROFILES } from "./mock-data";

const base = () =>
  A.signup(A.initialState(), {
    name: "Test User",
    email: "Test@Example.com",
    password: "secret1",
    role: "Software Engineer",
    skills: ["React"],
    location: "Pune, India",
    interests: ["Fintech"],
  });

describe("accounts", () => {
  it("signs the new member in and rejects a duplicate email", () => {
    const r = base();
    expect(r.state.sessionUserId).toBe(r.userId);
    const dup = A.signup(r.state, {
      name: "X", email: "test@example.com", password: "secret1", role: "Founder",
      skills: [], location: "", interests: [],
    });
    expect(dup.error).toBeDefined();
  });

  it("logs in only with the right password", () => {
    const s = A.logout(base().state);
    expect(A.login(s, "test@example.com", "wrong").error).toBeDefined();
    expect(A.login(s, "test@example.com", "secret1").state.sessionUserId).not.toBeNull();
  });
});

describe("connections", () => {
  it("sends one request per pair and accepting connects both people", () => {
    const { state, userId } = base();
    const me = userId!;
    const r1 = A.sendRequest(state, me, "maya-chen");
    expect(A.relationStatus(r1.state, me, "maya-chen")).toBe("outgoing");
    const r2 = A.sendRequest(r1.state, me, "maya-chen");
    expect(r2.connectionId).toBeUndefined();
    const accepted = A.respondRequest(r1.state, r1.connectionId!, true);
    expect(A.relationStatus(accepted, me, "maya-chen")).toBe("connected");
  });

  it("rejecting a request lets either side ask again later", () => {
    const { state, userId } = base();
    const incoming = A.connectionsOf(state, userId!).incoming[0]!;
    const rejected = A.respondRequest(state, incoming.id, false);
    expect(A.relationStatus(rejected, userId!, incoming.from)).toBe("none");
  });
});

describe("filters", () => {
  it("narrows founders by role and experience", () => {
    const res = filterPeople(DEMO_PROFILES, { ...EMPTY_PEOPLE_FILTERS, role: "Designer", experience: "6-10" });
    expect(res.map((p) => p.id)).toEqual(["lukas-weber"]);
  });
});
