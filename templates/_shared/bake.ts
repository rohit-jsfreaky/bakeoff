/**
 * A bake-off between packages you might add, on live data, and the decision written up as an Architecture Decision
 * Record (Michael Nygard's format: Title, Status, Context, Decision, Consequences; cognitect.com/blog/2011/11/15/
 * documenting-architecture-decisions). Sources, all CORS open:
 * - deps.dev (api.deps.dev/v3): versions and release dates, licences, advisories, build provenance, dependency graph,
 *   and the source repo's stars, open issues and OpenSSF Scorecard;
 * - npm's download counts (api.npmjs.org/downloads/point/last-week/…), for npm packages only.
 * Pure, no imports: the app, the sample script, the templates and the tests share it.
 */

export type System = "npm" | "pypi";
export type Want = { system: System; name: string };

/** "zod", "npm:zod", "pypi:pydantic", npmjs.com or pypi.org links: up to four, in order. */
export function parseCandidates(text: string): Want[] {
  const out: Want[] = [];
  for (const raw of text.split(/[\n,]+/)) {
    const s = raw.trim();
    if (!s) continue;
    let w: Want | undefined;
    const npm = s.match(/npmjs\.com\/package\/((?:@[^/\s]+\/)?[^/\s?#]+)/i);
    const pypi = s.match(/pypi\.org\/project\/([^/\s?#]+)/i);
    if (npm) w = { system: "npm", name: decodeURIComponent(npm[1]) };
    else if (pypi) w = { system: "pypi", name: pypi[1] };
    else if (/^(npm|pypi):/i.test(s)) w = { system: s.slice(0, s.indexOf(":")).toLowerCase() as System, name: s.slice(s.indexOf(":") + 1).trim() };
    else if (/^(@[\w.-]+\/)?[\w.-]+$/.test(s)) w = { system: "npm", name: s };
    if (!w || !w.name) continue;
    w.name = w.system === "pypi" ? w.name.toLowerCase().replace(/[_.]+/g, "-") : w.name.toLowerCase();
    if (!out.some((x) => x.system === w!.system && x.name === w!.name)) out.push(w);
  }
  return out.slice(0, 4);
}

const API = "https://api.deps.dev/v3";
const enc = encodeURIComponent;
export const urls = {
  package: (w: Want) => `${API}/systems/${w.system}/packages/${enc(w.name)}`,
  version: (w: Want, v: string) => `${API}/systems/${w.system}/packages/${enc(w.name)}/versions/${enc(v)}`,
  dependencies: (w: Want, v: string) => `${API}/systems/${w.system}/packages/${enc(w.name)}/versions/${enc(v)}:dependencies`,
  project: (id: string) => `${API}/projects/${enc(id)}`,
  // npm's bulk endpoint doesn't take scoped names, so those are asked one at a time.
  downloads: (names: string[]) => `https://api.npmjs.org/downloads/point/last-week/${names.map((n) => (n.startsWith("@") ? n : enc(n))).join(",")}`,
};

type PackageRes = { versions: Array<{ versionKey: { version: string }; publishedAt?: string; isDefault?: boolean; isDeprecated?: boolean }> };
type VersionRes = { versionKey: { version: string }; publishedAt?: string; isDeprecated?: boolean; deprecatedReason?: string; licenses?: string[]; advisoryKeys?: unknown[]; attestations?: Array<{ verified?: boolean }>; slsaProvenances?: Array<{ verified?: boolean }>; relatedProjects?: Array<{ projectKey: { id: string }; relationType: string }> };
type DepsRes = { nodes?: Array<{ relation: string }> };
type ProjectRes = { projectKey: { id: string }; starsCount?: number; openIssuesCount?: number; scorecard?: { overallScore?: number; checks?: Array<{ name: string; score: number }> } } | null;

export const defaultVersion = (p: PackageRes) => (p.versions.find((v) => v.isDefault) ?? p.versions.at(-1))?.versionKey.version;
export const sourceRepo = (v: VersionRes) => v.relatedProjects?.find((r) => r.relationType === "SOURCE_REPO")?.projectKey.id;

export type Candidate = {
  system: System;
  name: string;
  version: string;
  released?: string;
  firstRelease?: string;
  releases12m: number;
  deprecated: boolean;
  licenses: string[];
  advisories: number;
  provenance: boolean;
  direct: number;
  total: number;
  repo?: string;
  stars?: number;
  openIssues?: number;
  scorecard?: number;
  maintained?: number;
  downloads?: number;
};

const DAY = 86400000;
export function candidate(w: Want, d: { package: PackageRes; version: VersionRes; dependencies: DepsRes; project: ProjectRes; downloads?: number }, today: string): Candidate {
  const dates = d.package.versions.map((v) => v.publishedAt).filter((x): x is string => !!x).sort();
  const yearAgo = new Date(Date.parse(`${today}T00:00:00Z`) - 365 * DAY).toISOString();
  const nodes = d.dependencies.nodes ?? [];
  const sc = d.project?.scorecard;
  return {
    system: w.system,
    name: w.name,
    version: d.version.versionKey.version,
    released: d.version.publishedAt?.slice(0, 10),
    firstRelease: dates[0]?.slice(0, 10),
    releases12m: dates.filter((x) => x >= yearAgo).length,
    deprecated: !!d.version.isDeprecated,
    licenses: d.version.licenses ?? [],
    advisories: d.version.advisoryKeys?.length ?? 0,
    provenance: [...(d.version.attestations ?? []), ...(d.version.slsaProvenances ?? [])].some((a) => a.verified),
    direct: nodes.filter((n) => n.relation === "DIRECT").length,
    total: Math.max(0, nodes.length - 1),
    repo: d.project?.projectKey.id,
    stars: d.project?.starsCount,
    openIssues: d.project?.openIssuesCount,
    scorecard: sc?.overallScore,
    maintained: sc?.checks?.find((c) => c.name === "Maintained")?.score,
    downloads: d.downloads,
  };
}

const PERMISSIVE = /^(MIT|ISC|Apache-2\.0|BSD-2-Clause|BSD-3-Clause|0BSD|Unlicense|MIT-0|BlueOak-1\.0\.0|Python-2\.0|PSF-2\.0)$/i;
const monthsSince = (iso: string, today: string) => Math.floor((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${iso}T00:00:00Z`)) / (30.44 * DAY));

/** What to look at before choosing it, in plain words. */
export function flags(c: Candidate, today: string) {
  const out: string[] = [];
  if (c.deprecated) out.push("Its latest version is marked deprecated.");
  if (c.advisories) out.push(`${c.advisories} known ${c.advisories === 1 ? "advisory affects" : "advisories affect"} ${c.version}.`);
  if (c.released && monthsSince(c.released, today) >= 12) out.push(`No release for ${monthsSince(c.released, today)} months.`);
  const odd = c.licenses.filter((l) => !PERMISSIVE.test(l));
  if (!c.licenses.length) out.push("No licence found: check before using it.");
  else if (odd.length) out.push(`Licence ${odd.join(", ")}: check it suits your project.`);
  if (c.maintained !== undefined && c.maintained < 5) out.push(`OpenSSF Scorecard's Maintained check: ${c.maintained}/10.`);
  if (c.total >= 25) out.push(`Brings in ${c.total} packages.`);
  return out;
}

type Better = "high" | "low";
/** The rows of the comparison: what's shown, and which way is better (for marking the best in each row). */
export const METRICS: Array<{ key: string; label: string; get: (c: Candidate) => number | undefined; show: (c: Candidate, today: string) => string; better?: Better }> = [
  { key: "downloads", label: "Weekly downloads", get: (c) => c.downloads, show: (c) => (c.downloads === undefined ? "n/a" : compact(c.downloads)), better: "high" },
  { key: "released", label: "Latest release", get: (c) => (c.released ? Date.parse(c.released) : undefined), show: (c, t) => (c.released ? `${c.version}, ${ago(c.released, t)}` : c.version), better: "high" },
  { key: "releases12m", label: "Versions in 12 months", get: (c) => c.releases12m, show: (c) => String(c.releases12m) },
  { key: "total", label: "Packages it brings in", get: (c) => c.total, show: (c) => (c.total === c.direct ? String(c.total) : `${c.total} (${c.direct} direct)`), better: "low" },
  { key: "advisories", label: "Known advisories", get: (c) => c.advisories, show: (c) => String(c.advisories), better: "low" },
  { key: "licenses", label: "Licence", get: () => undefined, show: (c) => c.licenses.join(", ") || "none found" },
  { key: "scorecard", label: "OpenSSF Scorecard", get: (c) => c.scorecard, show: (c) => (c.scorecard === undefined ? "not scored" : `${c.scorecard}/10`), better: "high" },
  { key: "stars", label: "Repo stars", get: (c) => c.stars, show: (c) => (c.stars === undefined ? "n/a" : compact(c.stars)), better: "high" },
  { key: "provenance", label: "Build provenance", get: (c) => (c.provenance ? 1 : 0), show: (c) => (c.provenance ? "verified" : "none"), better: "high" },
];
export function compact(n: number) {
  if (n >= 1e9) return `${(n / 1e9).toFixed(1).replace(/\.0$/, "")}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1e4) return `${Math.round(n / 1e3)}k`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1).replace(/\.0$/, "")}k`;
  return n.toLocaleString("en-GB");
}
function ago(iso: string, today: string) {
  const days = Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${iso}T00:00:00Z`)) / DAY);
  if (days < 1) return "today";
  if (days < 60) return `${days} days ago`;
  const m = Math.round(days / 30.44);
  return m < 24 ? `${m} months ago` : `${Math.round(m / 12)} years ago`;
}

/** The table: a row per metric, a cell per candidate, the best in each comparable row marked. */
export function table(cs: Candidate[], today: string) {
  return METRICS.map((m) => {
    const vals = cs.map(m.get);
    const known = vals.filter((v): v is number => v !== undefined);
    const best = m.better && known.length > 1 && new Set(known).size > 1 ? (m.better === "high" ? Math.max(...known) : Math.min(...known)) : undefined;
    return { label: m.label, cells: cs.map((c, i) => ({ text: m.show(c, today).slice(0, 40), best: best !== undefined && vals[i] === best })) };
  });
}

export type Meta = { number: number; purpose: string; chosen?: string; status: "proposed" | "accepted"; deciders?: string; context?: string; why?: string; date: string };

/** The values the three templates take. */
export function toValues(cs: Candidate[], meta: Meta) {
  const chosen = cs.find((c) => c.name === meta.chosen) ?? undefined;
  const others = cs.filter((c) => c !== chosen);
  const consequences = chosen
    ? [
        `We take on ${chosen.name}'s licence (${chosen.licenses.join(", ") || "none found"})${chosen.total ? ` and ${chosen.total} package${chosen.total === 1 ? "" : "s"} it brings in` : ", and nothing it brings in"}.`,
        ...flags(chosen, meta.date),
        ...(others.length ? [`We don't use ${others.map((o) => o.name).join(" or ")}; revisit this if ${chosen.name} stops being maintained.`] : []),
      ]
    : [];
  return {
    number: meta.number,
    title: (chosen ? `Use ${chosen.name} for ${meta.purpose.trim()}` : `Choose a package for ${meta.purpose.trim()}`).slice(0, 100),
    purpose: meta.purpose.trim().slice(0, 80),
    status: meta.status,
    date: meta.date,
    deciders: meta.deciders?.trim().slice(0, 100) || undefined,
    context: meta.context?.trim().slice(0, 800) || undefined,
    why: meta.why?.trim().slice(0, 800) || undefined,
    chosen: chosen?.name,
    candidates: cs.map((c) => ({ name: c.name, system: c.system, version: c.version, repo: c.repo, flags: flags(c, meta.date).slice(0, 4) })),
    rows: table(cs, meta.date),
    consequences: consequences.slice(0, 8).map((s) => s.slice(0, 200)),
  };
}
