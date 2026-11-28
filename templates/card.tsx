/**
 * The card: a 1200 × 630 image of the bake-off for the team channel. A column per candidate, the chosen one marked,
 * the main numbers, and the best in each row in green.
 */
import { Canvas, Column, Row, Text } from "@hyper-elements/react";
import { template } from "@hyper-elements/react/template";
import { FONT_FILES, GREEN, INK, INK2, LINE, MINT, MONO, MUTED, PAPER, SANS, WASH, adrId, example, fields, type Values } from "./_shared/doc.tsx";

const W = 1200;
const H = 630;
const PAD = 56;
const IN = W - 2 * PAD;
const SHOWN = ["Weekly downloads", "Latest release", "Packages it brings in", "Known advisories", "OpenSSF Scorecard", "Repo stars", "Licence"];

export default template({
  id: "bakeoff.Card",
  version: "1.0.0",
  label: "The bake-off (image)",
  guidance: "Post it with the decision in the team channel.",
  root: "Canvas",
  formats: { card: { width: W, height: H, scale: 1 } },
  fields,
  rules: { require: { core: ["image/overflow", "image/glyph", "image/fit"] } },
  example,
  render(input) {
    const v = input as unknown as Values;
    const rows = v.rows.filter((r) => SHOWN.includes(r.label));
    const LW = 230;
    const TW = IN - 3; // inside the table's border
    const CW = Math.floor((TW - LW) / v.candidates.length);
    return (
      <Canvas width={W} height={H} fonts={FONT_FILES} style={{ backgroundColor: PAPER, fontFamily: SANS, color: INK, padding: [46, PAD, 0], gap: 14 }}>
        <Row style={{ width: IN, alignItems: "end" }}>
          <Column style={{ width: IN - 200 }}>
            <Text style={{ fontFamily: MONO, fontWeight: 500, fontSize: 16, color: GREEN }}>{`${adrId(v.number)} · ${v.status.toUpperCase()}`}</Text>
            <Text fit={{ sizes: [36, 32, 28], maxLines: 1 }} style={{ width: IN - 200, fontWeight: 800, lineHeight: 1.2 }}>
              {v.title}
            </Text>
          </Column>
          <Column style={{ width: 200 }}>
            <Text style={{ fontSize: 16, color: MUTED, textAlign: "right" }}>bake-off on live data</Text>
          </Column>
        </Row>
        <Column style={{ width: IN, gap: 0, border: `1.5px solid ${LINE}` }}>
          <Row style={{ width: TW, backgroundColor: WASH }}>
            <Text style={{ width: LW, fontSize: 16, padding: [12, 16] }}> </Text>
            {v.candidates.map((c) => (
              <Column key={c.name} style={{ width: CW, padding: [10, 16], backgroundColor: c.name === v.chosen ? MINT : WASH }}>
                <Text fit={{ sizes: [24, 21, 18], maxLines: 1 }} style={{ width: CW - 32, fontFamily: MONO, fontWeight: 500, color: c.name === v.chosen ? GREEN : INK }}>
                  {c.name}
                </Text>
                <Text style={{ fontSize: 14, color: c.name === v.chosen ? GREEN : MUTED }}>{c.name === v.chosen ? "chosen" : " "}</Text>
              </Column>
            ))}
          </Row>
          {rows.map((r) => (
            <Row key={r.label} style={{ width: TW, border: { top: `1.5px solid ${LINE}` } }}>
              <Text style={{ width: LW, fontSize: 18, color: INK2, padding: [10, 16] }}>{r.label}</Text>
              {r.cells.map((cell, i) => (
                <Text key={i} fit={{ sizes: [19, 17, 15], maxLines: 1 }} style={{ width: CW, fontWeight: cell.best ? 800 : 400, color: cell.best ? GREEN : INK, padding: [10, 16] }}>
                  {cell.text}
                </Text>
              ))}
            </Row>
          ))}
        </Column>
      </Canvas>
    );
  },
});
