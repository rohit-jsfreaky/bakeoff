// The sample: a made-up team choosing a schema validation library for its API, with the real data for zod, yup and
// valibot saved in public/samples/bakeoff-schema.json (deps.dev and npm, read 29 Nov 2026).
export const SAMPLE_LIST = "zod\nyup\nvalibot";
export const SAMPLE = {
  number: 7,
  purpose: "request validation in the API",
  chosen: "zod",
  status: "accepted" as const,
  deciders: "Platform team (sample)",
  context: "Our API checks request bodies by hand in each handler, and the checks have drifted from the TypeScript types. We want one schema per endpoint that validates at runtime and gives us the static type.",
  why: "zod infers the TypeScript type from the schema, has no dependencies, and is the most used of the three by far, so most of the team already knows it. valibot is lighter per import, but we would be the first on the team to learn it.",
};
