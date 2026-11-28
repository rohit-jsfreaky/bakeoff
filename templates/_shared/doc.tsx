/**
 * What every Bakeoff template shares: the fields (the ADR's number, title, status, context and decision, the
 * candidates, the comparison table, the consequences) and an engineering-notebook look: Archivo, Martian Mono for
 * numbers and names, a green mark on the best in each row.
 */
import { defineTheme, prop } from "@hyper-elements/react";
import sample from "./example.ts";

export const fields = {
  number: prop.number({ label: "ADR number", required: true, min: 1, integer: true }),
  title: prop.text({ label: "Title", required: true, maxLength: 100 }),
  purpose: prop.text({ label: "For", required: true, maxLength: 80 }),
  status: prop.choice(["proposed", "accepted"], { label: "Status", required: true }),
  date: prop.date({ label: "Date", required: true }),
  deciders: prop.text({ label: "Deciders", maxLength: 100 }),
  context: prop.text({ label: "Context", maxLength: 800 }),
  why: prop.text({ label: "Why this one", maxLength: 800 }),
  chosen: prop.text({ label: "Chosen", maxLength: 214 }),
  candidates: prop.list(
    prop.object(
      {
        name: prop.text({ label: "Package", required: true, maxLength: 214 }),
        system: prop.choice(["npm", "pypi"], { label: "Registry", required: true }),
        version: prop.text({ label: "Version", required: true, maxLength: 60 }),
        repo: prop.text({ label: "Source repo", maxLength: 120 }),
        flags: prop.list(prop.text({ label: "Flag", maxLength: 120 }), { label: "To check", max: 4 }),
      },
      { label: "Candidate" },
    ),
    { label: "Candidates", min: 2, max: 4 },
  ),
  rows: prop.list(
    prop.object(
      {
        label: prop.text({ label: "Metric", required: true, maxLength: 30 }),
        cells: prop.list(prop.object({ text: prop.text({ label: "Value", required: true, maxLength: 40 }), best: prop.boolean({ label: "Best in the row" }) }, { label: "Cell" }), { label: "Cells", max: 4 }),
      },
      { label: "Row" },
    ),
    { label: "Comparison", max: 12 },
  ),
  consequences: prop.list(prop.text({ label: "Consequence", maxLength: 200 }), { label: "Consequences", max: 8 }),
};

export type Candidate = { name: string; system: "npm" | "pypi"; version: string; repo?: string; flags: string[] };
export type Values = { number: number; title: string; purpose: string; status: "proposed" | "accepted"; date: string; deciders?: string; context?: string; why?: string; chosen?: string; candidates: Candidate[]; rows: Array<{ label: string; cells: Array<{ text: string; best?: boolean }> }>; consequences: string[] };

/** The sample: a made-up team's ADR choosing between zod, yup and valibot. */
export const example = sample as unknown as Values;

/* ---------- look ---------- */

export const INK = "#0F172A";
export const INK2 = "#334155";
export const MUTED = "#5B6577";
export const LINE = "#E2E8F0";
export const WASH = "#F5F7FA";
export const PAPER = "#FFFFFF";
export const GREEN = "#15803D";
export const MINT = "#DCFCE7";
export const AMBER = "#92400E";
export const AMBER_BG = "#FEF3C7";

export const SANS = "Archivo, 'Helvetica Neue', Arial, sans-serif";
export const MONO = "'Martian Mono', Menlo, monospace";

export const FONT_FILES = [
  { family: "Archivo", src: "../fonts/Archivo-400.ttf", weight: 400 },
  { family: "Archivo", src: "../fonts/Archivo-600.ttf", weight: 600 },
  { family: "Archivo", src: "../fonts/Archivo-800.ttf", weight: 800 },
  { family: "Martian Mono", src: "../fonts/MartianMono-500.ttf", weight: 500 },
];
// The email loads its fonts from a CDN (Fontsource, OFL); clients that block web fonts fall back to Arial and Menlo.
const CDN = "https://cdn.jsdelivr.net/npm/@fontsource";
export const FONT_URLS = [
  { family: "Archivo", src: `${CDN}/archivo@5.3.0/files/archivo-latin-400-normal.woff2`, weight: 400 },
  { family: "Archivo", src: `${CDN}/archivo@5.3.0/files/archivo-latin-800-normal.woff2`, weight: 800 },
];

export const theme = defineTheme({
  colors: { background: WASH, foreground: INK, primary: GREEN, primaryForeground: PAPER, muted: MUTED, border: LINE, paper: PAPER },
  fonts: { body: SANS, heading: SANS },
  fontSizes: { body: 16 },
  lineHeights: { body: 1.5 },
  elements: { Heading: { fontWeight: 800, letterSpacing: -0.4, lineHeight: 1.18, by: { level: { 1: { fontSize: 26, mobile: { fontSize: 22 } }, 2: { fontSize: 18 } } } } },
  styles: {
    label: { fontFamily: SANS, fontWeight: 600, fontSize: 12, letterSpacing: 1, textTransform: "uppercase", color: MUTED },
    card: { backgroundColor: PAPER, padding: 26, gap: 16, border: `1px solid ${LINE}` },
  },
});

export const longDate = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const adrId = (n: number) => `ADR ${String(n).padStart(4, "0")}`;
