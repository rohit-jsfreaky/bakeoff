"use client";

import NextLink from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { AlertTriangle, ArrowLeft, Download01, File06, Image01, Mail01, XClose } from "@untitledui/icons";
import { candidate, defaultVersion, parseCandidates, sourceRepo, toValues, urls, type Candidate, type Want } from "../../templates/_shared/bake.ts";
import { renderLocal } from "@/lib/render-local";
import { SAMPLE, SAMPLE_LIST } from "@/lib/sample";
import { Logo } from "./Logo";

type Out = "adr" | "note" | "card";
const OUTS: Array<{ key: Out; label: string; icon: ReactNode; file: string }> = [
  { key: "adr", label: "ADR", icon: <File06 size={16} />, file: "adr.pdf" },
  { key: "note", label: "Team email", icon: <Mail01 size={16} />, file: "decision.html" },
  { key: "card", label: "Card", icon: <Image01 size={16} />, file: "bakeoff.png" },
];
const today = () => new Date().toISOString().slice(0, 10);
const json = async (u: string) => {
  const r = await fetch(u);
  if (!r.ok) throw Object.assign(new Error(String(r.status)), { status: r.status });
  return r.json();
};

/** Everything deps.dev and npm say about one package, read live. */
async function load(w: Want, downloads: Record<string, number>) {
  const pkg = await json(urls.package(w)).catch((e) => {
    throw new Error(e.status === 404 ? `${w.system === "npm" ? "npm" : "PyPI"} has no package “${w.name}”.` : `deps.dev answered ${e.message} for ${w.name}.`);
  });
  const v = defaultVersion(pkg);
  if (!v) throw new Error(`No versions found for ${w.name}.`);
  const [version, dependencies] = await Promise.all([json(urls.version(w, v)), json(urls.dependencies(w, v)).catch(() => ({ nodes: [] }))]);
  const repo = sourceRepo(version);
  const project = repo ? await json(urls.project(repo)).catch(() => null) : null;
  return candidate(w, { package: pkg, version, dependencies, project, downloads: downloads[w.name] }, today());
}
async function npmDownloads(names: string[]) {
  const out: Record<string, number> = {};
  const plain = names.filter((n) => !n.startsWith("@"));
  if (plain.length > 1) {
    const j = await json(urls.downloads(plain)).catch(() => ({}));
    for (const [k, v] of Object.entries(j as Record<string, { downloads?: number } | null>)) if (v?.downloads !== undefined) out[k] = v.downloads;
  }
  // One name answers flat ({ downloads }), and scoped names can't go in the bulk call.
  for (const n of names.filter((n) => n.startsWith("@") || plain.length === 1)) {
    const j = await json(urls.downloads([n])).catch(() => ({}));
    if ((j as { downloads?: number }).downloads !== undefined) out[n] = (j as { downloads: number }).downloads;
  }
  return out;
}

export function Desk() {
  const [cs, setCs] = useState<Candidate[] | null>(null);
  const [meta, setMeta] = useState({ number: 1, purpose: "", chosen: "", status: "proposed" as "proposed" | "accepted", deciders: "", context: "", why: "" });
  const [sheet, setSheet] = useState<Out | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(text: string, purpose: string, sample = false) {
    setBusy(true);
    setError(null);
    try {
      const ws = parseCandidates(text);
      if (ws.length < 2) throw new Error("Give two to four packages to compare.");
      let got: Candidate[];
      if (sample) {
        // The saved answers stand in for the live APIs, so the sample always shows what it showed on 29 Nov 2026.
        const d = await (await fetch("/samples/bakeoff-schema.json")).json();
        got = ws.map((w) => candidate(w, { ...d[w.name], downloads: d.downloads[w.name]?.downloads }, "2026-11-29"));
        setMeta({ ...SAMPLE, deciders: SAMPLE.deciders });
      } else {
        const dl = await npmDownloads(ws.filter((w) => w.system === "npm").map((w) => w.name));
        got = await Promise.all(ws.map((w) => load(w, dl)));
        setMeta((m) => ({ ...m, purpose, chosen: "" }));
      }
      setCs(got);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const values = useMemo(() => (cs ? toValues(cs, { ...meta, purpose: meta.purpose || "this", date: today() }) : null), [cs, meta]);

  if (!cs || !values) return <Start busy={busy} error={error} run={run} />;

  return (
    <div className="min-h-dvh flex flex-col bg-wash">
      <header className="h-14 shrink-0 bg-paper border-b border-line flex items-center gap-3 px-4 md:px-6">
        <NextLink href="/" className="flex items-center gap-2 font-extrabold text-[18px]" aria-label="Bakeoff home">
          <Logo /> <span className="max-[420px]:hidden">Bakeoff</span>
        </NextLink>
        <div className="flex-1" />
        <div className="flex gap-1.5">
          {OUTS.map((o) => (
            <button key={o.key} className={`btn !py-1.5 max-lg:!px-2.5 ${o.key === "adr" ? "btn-ink" : "btn-line"}`} onClick={() => setSheet(o.key)} aria-label={o.label}>
              {o.icon} <span className="hidden lg:inline">{o.label}</span>
            </button>
          ))}
        </div>
        <button className="btn btn-line !py-1.5 max-sm:!px-2.5" onClick={() => setCs(null)} aria-label="Other packages">
          <ArrowLeft size={16} /> <span className="hidden sm:inline">Other packages</span>
        </button>
      </header>

      <div className="flex-1 mx-auto w-full max-w-[1280px] px-4 md:px-6 py-6 grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[340px_minmax(0,1fr)] gap-6 items-start">
        <aside className="min-w-0 space-y-4 lg:sticky lg:top-6">
          <section className="bg-paper border border-line rounded-lg p-4 space-y-3">
            <p className="label">The decision</p>
            <div className="grid grid-cols-[90px_1fr] gap-2">
              <label className="block">
                <span className="text-[12.5px] font-semibold text-ink-2">ADR no.</span>
                <input type="number" min={1} className="input mt-1 !py-1.5 !text-[14px]" value={meta.number} onChange={(e) => setMeta({ ...meta, number: Math.max(1, Number(e.target.value) || 1) })} />
              </label>
              <label className="block">
                <span className="text-[12.5px] font-semibold text-ink-2">Status</span>
                <select className="input mt-1 !py-1.5 !text-[14px]" value={meta.status} onChange={(e) => setMeta({ ...meta, status: e.target.value as "proposed" | "accepted" })}>
                  <option value="proposed">Proposed</option>
                  <option value="accepted">Accepted</option>
                </select>
              </label>
            </div>
            <label className="block">
              <span className="text-[12.5px] font-semibold text-ink-2">For</span>
              <input className="input mt-1 !py-1.5 !text-[14px]" maxLength={80} placeholder="request validation in the API" value={meta.purpose} onChange={(e) => setMeta({ ...meta, purpose: e.target.value })} />
            </label>
            <fieldset>
              <legend className="text-[12.5px] font-semibold text-ink-2">We choose</legend>
              <div className="mt-1 flex flex-wrap gap-2">
                {cs.map((c) => (
                  <label key={c.name} className={`chip-pick ${meta.chosen === c.name ? "is-on" : ""}`}>
                    <input type="radio" name="chosen" className="sr-only" checked={meta.chosen === c.name} onChange={() => setMeta({ ...meta, chosen: c.name })} />
                    {c.name}
                  </label>
                ))}
              </div>
            </fieldset>
            {(
              [
                ["context", "Context: what's pushing this decision", 800, "h-24"],
                ["why", "Why this one", 800, "h-24"],
              ] as const
            ).map(([k, l, max, h]) => (
              <label key={k} className="block">
                <span className="text-[12.5px] font-semibold text-ink-2">{l}</span>
                <textarea className={`input mt-1 !text-[14px] ${h}`} maxLength={max} value={meta[k]} onChange={(e) => setMeta({ ...meta, [k]: e.target.value })} />
              </label>
            ))}
            <label className="block">
              <span className="text-[12.5px] font-semibold text-ink-2">Deciders</span>
              <input className="input mt-1 !py-1.5 !text-[14px]" maxLength={100} value={meta.deciders} onChange={(e) => setMeta({ ...meta, deciders: e.target.value })} />
            </label>
          </section>
        </aside>

        <main className="min-w-0 space-y-4">
          <section className="bg-paper border border-line rounded-lg overflow-x-auto">
            <table className="w-full min-w-[620px] text-[14px]">
              <thead>
                <tr className="bg-wash">
                  <th className="text-left p-3 w-[200px]" />
                  {cs.map((c) => (
                    <th key={c.name} className={`text-left p-3 font-mono font-medium ${c.name === meta.chosen ? "text-green bg-mint" : ""}`}>
                      {c.name}
                      <span className="block font-sans text-[12px] text-muted font-normal">{c.system === "npm" ? "npm" : "PyPI"}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {values.rows.map((r) => (
                  <tr key={r.label} className="border-t border-line">
                    <td className="p-3 text-ink-2">{r.label}</td>
                    {r.cells.map((cell, i) => (
                      <td key={i} className={`p-3 ${cell.best ? "text-green font-bold" : ""}`}>
                        {cell.text}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="px-3 pb-3 text-[12.5px] text-muted">Green: best in the row. Versions in 12 months counts every published version, pre-releases included.</p>
          </section>
          {values.candidates.some((c) => c.flags.length) ? (
            <section className="bg-amber-bg border border-line rounded-lg p-4 space-y-1.5">
              <p className="label !text-amber">To check</p>
              {values.candidates
                .filter((c) => c.flags.length)
                .map((c) => (
                  <p key={c.name} className="text-[14px] text-amber flex gap-2">
                    <AlertTriangle size={15} className="shrink-0 mt-0.5" /> <span>
                      <b className="font-mono font-medium">{c.name}</b>: {c.flags.join(" ")}
                    </span>
                  </p>
                ))}
            </section>
          ) : null}
          {values.consequences.length ? (
            <section className="bg-paper border border-line rounded-lg p-4 space-y-1.5">
              <p className="label">Consequences, from the chosen package&apos;s data</p>
              {values.consequences.map((c) => (
                <p key={c} className="text-[14.5px] text-ink-2">
                  {c}
                </p>
              ))}
            </section>
          ) : (
            <p className="text-[14px] text-muted px-1">Pick the package you choose, and the ADR fills in its decision and consequences.</p>
          )}
        </main>
      </div>

      {sheet ? <Sheet out={sheet} setOut={setSheet} values={values} onClose={() => setSheet(null)} /> : null}
    </div>
  );
}

/* ---------- start ---------- */

function Start({ busy, error, run }: { busy: boolean; error: string | null; run: (t: string, purpose: string, sample?: boolean) => void }) {
  const [text, setText] = useState("");
  const [purpose, setPurpose] = useState("");
  return (
    <div className="min-h-dvh grid place-items-center p-4 md:p-8 bg-wash">
      <div className="w-full max-w-[620px] bg-paper border border-line rounded-xl overflow-hidden shadow-[0_30px_60px_-34px_rgb(15_23_42/0.35)]">
        <div className="p-6 md:p-8 border-b border-line">
          <NextLink href="/" className="flex items-center gap-2 font-extrabold text-[18px]">
            <Logo /> Bakeoff
          </NextLink>
          <h1 className="mt-6 font-extrabold text-[30px] md:text-[36px] leading-[1.1] tracking-[-0.02em]">Which packages?</h1>
          <p className="mt-2 text-[15px] text-muted leading-relaxed">Two to four, one a line: npm names (zod), “pypi:” names (pypi:pydantic), or npmjs.com and pypi.org links. Your browser asks deps.dev and npm directly.</p>
        </div>
        <div className="p-6 md:p-8 space-y-3">
          <textarea className="input h-28 !text-[14px] font-mono" value={text} onChange={(e) => setText(e.target.value)} placeholder={"zod\nyup\nvalibot"} aria-label="Packages" />
          <input className="input !text-[14px]" value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="What for? (request validation in the API)" aria-label="What for" />
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-ink" disabled={busy || parseCandidates(text).length < 2} onClick={() => run(text, purpose)}>
              Compare
            </button>
            <button className="btn btn-line" disabled={busy} onClick={() => run(SAMPLE_LIST, SAMPLE.purpose, true)}>
              Sample: zod, yup or valibot
            </button>
          </div>
          {busy ? <p className="text-[13px] text-muted">Asking deps.dev and npm…</p> : null}
          {error ? (
            <p className="text-[13.5px] text-red flex gap-2">
              <AlertTriangle size={16} className="shrink-0 mt-0.5" /> {error}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/* ---------- outputs ---------- */

function Sheet({ out, setOut, values, onClose }: { out: Out; setOut: (o: Out) => void; values: ReturnType<typeof toValues>; onClose: () => void }) {
  const [view, setView] = useState<{ url?: string; html?: string; issues?: string[] } | null>(null);
  const key = JSON.stringify(values);
  useEffect(() => {
    let alive = true;
    const timer = setTimeout(async () => {
      const res = await renderLocal({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ output: out, values }) });
      const type = res.headers.get("Content-Type") ?? "";
      const next = type.includes("json")
        ? await res.json().then((j) => (res.ok ? { html: j.html as string } : { issues: (j.diagnostics ?? [{ message: j.error }]).map((d: { message: string; path?: string }) => `${d.path ? `${d.path.replace(/^values\./, "")}: ` : ""}${d.message}`) }))
        : { url: URL.createObjectURL(await res.blob()) };
      if (!alive) return;
      setView((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url);
        return next;
      });
    }, 150);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [out, key]);

  function download() {
    if (!view || view.issues) return;
    const a = document.createElement("a");
    a.href = view.url ?? URL.createObjectURL(new Blob([view.html ?? ""], { type: "text/html" }));
    a.download = `${String(values.number).padStart(4, "0")}-${values.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40)}-${OUTS.find((o) => o.key === out)!.file}`;
    a.click();
  }

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-ink/35" onClick={onClose}>
      <div className="w-full md:w-[min(1040px,94vw)] h-full bg-paper flex flex-col shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="h-14 shrink-0 border-b border-line flex items-center gap-1 sm:gap-2 px-3 sm:px-5">
          {OUTS.map((o) => (
            <button key={o.key} onClick={() => o.key !== out && (setOut(o.key), setView(null))} className={`px-3 py-1.5 rounded-md text-[14px] font-semibold whitespace-nowrap ${out === o.key ? "bg-ink text-white" : "text-muted hover:text-ink"}`}>
              {o.label}
            </button>
          ))}
          <div className="flex-1" />
          <button className="btn btn-ink max-sm:!px-2.5" onClick={download} disabled={!view || !!view.issues} aria-label="Download">
            <Download01 size={16} /> <span className="hidden sm:inline">Download</span>
          </button>
          <button className="text-muted hover:text-ink ml-1" onClick={onClose} aria-label="Close">
            <XClose size={20} />
          </button>
        </div>
        <div className="flex-1 min-h-0 bg-wash flex">
          {view?.issues ? (
            <div className="m-6 rounded-lg bg-amber-bg p-4 space-y-1 self-start">
              <p className="font-semibold text-red text-[14px]">The template refused these values</p>
              {view.issues.map((m) => (
                <p key={m} className="text-[13px]">
                  {m}
                </p>
              ))}
            </div>
          ) : view?.url && out === "adr" ? (
            <iframe title="Architecture Decision Record" src={view.url} className="flex-1" />
          ) : view?.url ? (
            <div className="flex-1 min-h-0 flex items-center justify-center p-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={view.url} alt="Bake-off card" className="max-h-full max-w-full object-contain border border-line rounded-lg shadow-lg" />
            </div>
          ) : view?.html ? (
            <iframe title="Decision email" srcDoc={view.html} className="flex-1 bg-white" />
          ) : (
            <p className="m-auto text-[14px] text-muted">Rendering with Hyper Elements…</p>
          )}
        </div>
      </div>
    </div>
  );
}
