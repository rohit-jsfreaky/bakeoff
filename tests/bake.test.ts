import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { candidate, compact, flags, parseCandidates, table, toValues, urls } from "../templates/_shared/bake.ts";

const data = JSON.parse(readFileSync(new URL("../public/samples/bakeoff-schema.json", import.meta.url), "utf8"));
const cs = parseCandidates("zod\nyup\nvalibot").map((w) => candidate(w, { ...data[w.name], downloads: data.downloads[w.name]?.downloads }, "2026-11-29"));

test("reads candidates in any form: names, registry prefixes, npm and PyPI links; up to four", () => {
  assert.deepEqual(parseCandidates("zod, npm:Yup\nhttps://www.npmjs.com/package/@sinclair/typebox\nhttps://pypi.org/project/Pydantic_Core/\nzod\na\nb"), [
    { system: "npm", name: "zod" },
    { system: "npm", name: "yup" },
    { system: "npm", name: "@sinclair/typebox" },
    { system: "pypi", name: "pydantic-core" },
  ]);
  assert.equal(urls.package({ system: "npm", name: "@sinclair/typebox" }), "https://api.deps.dev/v3/systems/npm/packages/%40sinclair%2Ftypebox");
  assert.equal(urls.downloads(["zod", "@sinclair/typebox"]), "https://api.npmjs.org/downloads/point/last-week/zod,@sinclair/typebox");
});

test("a candidate from deps.dev and npm's answers", () => {
  const [zod, yup] = cs;
  assert.equal(zod.version, "4.6.7");
  assert.deepEqual(zod.licenses, ["MIT"]);
  assert.equal(zod.total, 0);
  assert.equal(zod.provenance, true);
  assert.equal(zod.scorecard, 5.1);
  assert.equal(yup.total, 4);
  assert.equal(yup.releases12m, 0);
  assert.deepEqual(flags(yup, "2026-11-29"), ["No release for 14 months.", "OpenSSF Scorecard's Maintained check: 0/10."]);
});

test("flags: deprecated, advisories, licences that need a look", () => {
  const odd = { ...cs[0], deprecated: true, advisories: 2, licenses: ["GPL-3.0-only"], maintained: undefined };
  assert.deepEqual(flags(odd, "2026-11-29"), ["Its latest version is marked deprecated.", "2 known advisories affect 4.6.7.", "Licence GPL-3.0-only: check it suits your project."]);
});

test("the table marks the best in comparable rows only, and ties for best both win", () => {
  const t = table(cs, "2026-11-29");
  const row = (l: string) => t.find((r) => r.label === l)!.cells.map((c) => c.best);
  assert.deepEqual(row("Weekly downloads"), [true, false, false]);
  assert.deepEqual(row("Packages it brings in"), [true, false, true]);
  assert.deepEqual(row("Known advisories"), [false, false, false]); // all equal: no winner
  assert.deepEqual(row("Licence"), [false, false, false]); // not ranked
  assert.equal(compact(9109), "9.1k");
  assert.equal(compact(438523831), "438.5M");
});

test("the ADR's consequences come from the chosen package's own data", () => {
  const v = toValues(cs, { number: 7, purpose: "request validation", chosen: "yup", status: "proposed", date: "2026-11-29" });
  assert.equal(v.title, "Use yup for request validation");
  assert.deepEqual(v.consequences, [
    "We take on yup's licence (MIT) and 4 packages it brings in.",
    "No release for 14 months.",
    "OpenSSF Scorecard's Maintained check: 0/10.",
    "We don't use zod or valibot; revisit this if yup stops being maintained.",
  ]);
});
