/**
 * The note: the decision as an email to the team. What we chose and why, the comparison, and what it means for us.
 */
import { Column, Email, Heading, Row, Section, Text } from "@hyper-elements/react";
import { lint } from "@hyper-elements/lint";
import { template } from "@hyper-elements/react/template";
import { AMBER, FONT_URLS, GREEN, INK, INK2, LINE, MONO, MUTED, WASH, adrId, example, fields, longDate, theme, type Values } from "./_shared/doc.tsx";

const label = { fontWeight: 600, fontSize: 12, letterSpacing: 1, textTransform: "uppercase", color: MUTED } as const;

export default template({
  id: "bakeoff.Note",
  version: "1.0.0",
  label: "Decision for the team (email)",
  guidance: "Send it to the team: what we chose, why, and the numbers.",
  root: "Email",
  fields,
  rules: { plugins: { lint: lint() }, require: { lint: ["lang", "contrast", "link-text"] }, root: { previewText: true } },
  example,
  render(input) {
    const v = input as unknown as Values;
    return (
      <Email theme={theme} lang="en" width={600} fonts={FONT_URLS} title={`${adrId(v.number)}: ${v.title}`} previewText={v.chosen ? `We'll use ${v.chosen} for ${v.purpose} (${v.status}). Compared with ${v.candidates.filter((c) => c.name !== v.chosen).map((c) => c.name).join(" and ")}.` : `Choosing a package for ${v.purpose}.`} style={{ gap: 0 }}>
        <Section style={{ padding: [28, 24, 12] }}>
          <Text style={{ ...label, color: GREEN }}>{`${adrId(v.number)} · ${v.status}`}</Text>
        </Section>
        <Column style={{ apply: ["card"] }}>
          <Heading level={1}>{v.title}</Heading>
          {v.context ? <Text style={{ color: INK2 }}>{v.context}</Text> : null}
          {v.chosen ? <Text style={{ padding: [12, 14], backgroundColor: WASH, color: INK, fontWeight: 800 }}>{`We will use ${v.chosen} for ${v.purpose}.`}</Text> : null}
          {v.why ? <Text style={{ color: INK }}>{v.why}</Text> : null}
          <Text style={label}>The bake-off</Text>
          <Column style={{ gap: 0 }}>
            <Row style={{ gap: 8, padding: [6, 0] }}>
              <Column style={{ width: 150 }}>
                <Text style={{ fontSize: 13, color: MUTED }}>{longDate(v.date)}</Text>
              </Column>
              {v.candidates.map((c) => (
                <Column key={c.name}>
                  <Text style={{ fontFamily: MONO, fontSize: 13, color: c.name === v.chosen ? GREEN : INK }}>{c.name}</Text>
                </Column>
              ))}
            </Row>
            {v.rows.map((r) => (
              <Row key={r.label} style={{ gap: 8, padding: [6, 0], border: { top: `1px solid ${LINE}` } }}>
                <Column style={{ width: 150 }}>
                  <Text style={{ fontSize: 14, color: INK2 }}>{r.label}</Text>
                </Column>
                {r.cells.map((cell, i) => (
                  <Column key={i}>
                    <Text style={{ fontSize: 14, fontWeight: cell.best ? 800 : 400, color: cell.best ? GREEN : INK }}>{cell.text}</Text>
                  </Column>
                ))}
              </Row>
            ))}
          </Column>
          {v.candidates
            .filter((c) => c.flags.length)
            .map((c) => (
              <Text key={c.name} style={{ fontSize: 14, color: AMBER }}>{`${c.name}: ${c.flags.join(" ")}`}</Text>
            ))}
          {v.consequences.length ? <Text style={label}>What it means</Text> : null}
          {v.consequences.map((c) => (
            <Text key={c} style={{ fontSize: 15, color: INK2 }}>{c}</Text>
          ))}
        </Column>
        <Section style={{ padding: [16, 24, 28] }}>
          <Text style={{ fontSize: 14, color: MUTED }}>{`${v.deciders ? `${v.deciders}. ` : ""}Data from deps.dev and npm on ${longDate(v.date)}. The full record is the ${adrId(v.number)} PDF.`}</Text>
        </Section>
      </Email>
    );
  },
});
