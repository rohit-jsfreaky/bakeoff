/**
 * The ADR: an Architecture Decision Record as an A4 PDF, in Michael Nygard's parts (Title, Status, Context, Decision,
 * Consequences), with the bake-off table that backs the decision: each candidate's live numbers, the best in each row
 * marked, and what to check about each. One or two pages, as Nygard asked.
 */
import { Column, Document, PageFooter, PageNumber, Row, Text } from "@hyper-elements/react";
import { template } from "@hyper-elements/react/template";
import { AMBER, AMBER_BG, FONT_FILES, GREEN, INK, INK2, LINE, MINT, MONO, MUTED, SANS, WASH, adrId, example, fields, longDate, type Values } from "./_shared/doc.tsx";

const W = 682;
const label = { fontFamily: SANS, fontWeight: 600, fontSize: 7.5, letterSpacing: 0.9, textTransform: "uppercase", color: MUTED } as const;

function Part({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <Column style={{ width: W, gap: 4 }}>
      <Text style={{ fontFamily: SANS, fontWeight: 800, fontSize: 12, color: INK }}>{name}</Text>
      {children}
    </Column>
  );
}

export default template({
  id: "bakeoff.Adr",
  version: "1.0.0",
  label: "Architecture Decision Record (PDF)",
  guidance: "Keep it with the code (docs/adr/) or in the team wiki: the decision, and the numbers it was made on.",
  root: "Document",
  formats: { a4: { size: "A4", orientation: "portrait" } },
  fields,
  example,
  render(input) {
    const v = input as unknown as Values;
    const n = v.candidates.length;
    const MW = 140;
    const TW = W - 2; // inside the table's border
    const CW = Math.floor((TW - MW) / n);
    return (
      <Document size="A4" margin={56} title={`${adrId(v.number)}: ${v.title}`} lang="en" fonts={FONT_FILES} style={{ fontFamily: SANS, fontSize: 10, color: INK, gap: 12 }}>
        <Row style={{ width: W, alignItems: "end", padding: [0, 0, 6], border: { bottom: `2px solid ${INK}` } }}>
          <Column>
            <Text style={{ fontFamily: MONO, fontWeight: 500, fontSize: 8, color: GREEN }}>{adrId(v.number)}</Text>
          </Column>
          <Column style={{ width: 320 }}>
            <Text style={{ ...label, textAlign: "right" }}>{`${longDate(v.date)}${v.deciders ? ` · ${v.deciders}` : ""}`}</Text>
          </Column>
        </Row>
        <Text style={{ width: W, fontWeight: 800, fontSize: 22, lineHeight: 1.2 }}>{v.title}</Text>
        <Row style={{ width: W, gap: 8, alignItems: "center" }}>
          <Column style={{ width: 80, backgroundColor: v.status === "accepted" ? MINT : AMBER_BG, padding: [2, 8] }}>
            <Text style={{ fontWeight: 600, fontSize: 8.5, color: v.status === "accepted" ? GREEN : AMBER, textAlign: "center" }}>{v.status === "accepted" ? "Accepted" : "Proposed"}</Text>
          </Column>
          <Text style={{ fontSize: 9, color: MUTED }}>{`Status · compared ${v.candidates.map((c) => c.name).join(", ")} on live data`}</Text>
        </Row>
        <Part name="Context">
          {v.context ? <Text style={{ fontSize: 10, lineHeight: 1.5, color: INK2 }}>{v.context}</Text> : null}
          <Text style={{ fontSize: 10, lineHeight: 1.5, color: INK2 }}>{`We compared ${n} packages for ${v.purpose}, on ${longDate(v.date)}:`}</Text>
          <Column style={{ width: W, gap: 0, border: `0.75px solid ${LINE}` }}>
            <Row style={{ width: TW, backgroundColor: WASH, padding: [5, 0] }}>
              <Text style={{ width: MW, fontSize: 8, color: MUTED, padding: [0, 8] }}> </Text>
              {v.candidates.map((c) => (
                <Text key={c.name} style={{ width: CW, fontFamily: MONO, fontWeight: 500, fontSize: 9, color: c.name === v.chosen ? GREEN : INK, padding: [0, 8] }}>{c.name}</Text>
              ))}
            </Row>
            {v.rows.map((r) => (
              <Row key={r.label} style={{ width: TW, padding: [4, 0], border: { top: `0.75px solid ${LINE}` } }}>
                <Text style={{ width: MW, fontSize: 8.5, color: INK2, padding: [0, 8] }}>{r.label}</Text>
                {r.cells.map((cell, i) => (
                  <Text key={i} style={{ width: CW, fontSize: 8.5, fontWeight: cell.best ? 600 : 400, color: cell.best ? GREEN : INK, padding: [0, 8] }}>{cell.text}</Text>
                ))}
              </Row>
            ))}
          </Column>
          <Text style={{ fontSize: 7.5, color: MUTED }}>Green: best in the row. Versions in 12 months counts every published version, pre-releases included.</Text>
          {v.candidates.some((c) => c.flags.length) ? (
            <Column style={{ width: W, gap: 2, padding: [6, 10], backgroundColor: AMBER_BG }}>
              {v.candidates
                .filter((c) => c.flags.length)
                .map((c) => (
                  <Text key={c.name} style={{ fontSize: 8.5, color: AMBER }}>{`${c.name}: ${c.flags.join(" ")}`}</Text>
                ))}
            </Column>
          ) : null}
        </Part>
        <Part name="Decision">
          <Text style={{ fontSize: 11, lineHeight: 1.5, fontWeight: 600 }}>{v.chosen ? `We will use ${v.chosen} for ${v.purpose}.` : "Not decided yet."}</Text>
          {v.why ? <Text style={{ fontSize: 10, lineHeight: 1.5, color: INK2 }}>{v.why}</Text> : null}
        </Part>
        {v.consequences.length ? (
          <Part name="Consequences">
            {v.consequences.map((c) => (
              <Text key={c} style={{ fontSize: 10, lineHeight: 1.5, color: INK2 }}>{c}</Text>
            ))}
          </Part>
        ) : null}
        <PageFooter style={{ padding: [8, 0, 0], border: { top: `0.75px solid ${LINE}` } }}>
          <Row>
            <Column>
              <Text style={{ fontSize: 7.5, color: MUTED }}>{`Bakeoff · data from deps.dev (versions, licences, advisories, dependencies, OpenSSF Scorecard) and npm (downloads), ${longDate(v.date)}`}</Text>
            </Column>
            <Column style={{ width: 70 }}>
              <Text style={{ fontSize: 7.5, color: MUTED, textAlign: "right" }}>
                Page <PageNumber /> of <PageNumber total />
              </Text>
            </Column>
          </Row>
        </PageFooter>
      </Document>
    );
  },
});
