import { store } from "./store";

export const DEMO_EMAIL = "demo@venturelink.app";
export const DEMO_PASSWORD = "venture123";

export function enterDemo() {
  const err = store.login(DEMO_EMAIL, DEMO_PASSWORD);
  if (!err) return;
  store.signup({
    name: "Alex Rivera",
    email: DEMO_EMAIL,
    password: DEMO_PASSWORD,
    role: "Software Engineer",
    skills: ["React", "TypeScript", "Node.js"],
    location: "Bengaluru, India",
    interests: ["Fintech", "AI / ML", "SaaS"],
  });
  store.updateProfile({
    about: "Full-stack engineer who has shipped products at two startups. Looking to start something in fintech or AI.",
    headline: "Full-stack engineer exploring fintech & AI",
    experienceYears: 5,
    lookingFor: "A business-minded co-founder with domain expertise.",
    contribute: "Building the product end-to-end, fast.",
  });
}
