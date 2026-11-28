# Bakeoff

**Compare the packages. Write the decision down.** Put two to four npm or PyPI packages side by side on live data
(downloads, releases, what they bring in, advisories, licence, OpenSSF Scorecard, build provenance), pick one, and
Bakeoff writes:

- an Architecture Decision Record (PDF, A4) in Michael Nygard's five parts (Title, Status, Context, Decision,
  Consequences), with the bake-off table as evidence and consequences taken from the chosen package's own data
- an email for the team: what we chose, why, the numbers, what it means
- a card (PNG, 1200 × 630) of the bake-off for the team channel

Built with [Hyper Elements](https://github.com/hyper-elements/hyper-elements) for the Hyper Elements Template Challenge.

**Live:** https://bakeoff.rohitkashyapmrt.workers.dev

![Bakeoff comparing zod, yup and valibot, with the decision fields on the left](media/desk.png)

## Why this exists

"When you need to add a package to a project do you actually check the github stars, last commit date, open issues,
bus factor, etc or do you just grab whatever the top stackoverflow answer says"
([r/webdev](https://www.reddit.com/r/webdev/comments/1ruslk4/)). "My measurement of maintained tends to be a heuristic
of: date of last commit, number of open issues, number of open PRs … Glad to hear someone mention license checks. My
swag for the percentile that actually does check? ~10% maybe?" ([r/node](https://www.reddit.com/r/node/comments/1ktsa19/)).
And once chosen, the reasons live in one person's head; an ADR keeps them, in the format from
[Michael Nygard's 2011 post](https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions) ("The whole
document should be one or two pages long").

**A real bake-off.** zod, yup and valibot on 29 November 2026: all MIT, no known advisories. zod: 438.5M downloads a week,
4.6.7 released 48 days ago, no dependencies, Scorecard 5.1, verified provenance. valibot: 33M, 1.5.0 three months ago,
no dependencies, not scored. yup: 15.2M, no release for 14 months, brings in 4 packages, Scorecard 3.1 with its
Maintained check at 0/10. A live check of date-fns, dayjs, @js-joda/core and pypi:arrow also works (scoped npm names
and PyPI side by side; arrow flagged for its "non-standard" licence and 13 months without a release).

| ADR | Team email | Card |
|---|---|---|
| ![ADR](media/adr.png) | ![Email](media/note-top.png) | ![Card](media/card.png) |

The landing page (7 sections with an FAQ): [media/landing.jpg](media/landing.jpg). On a phone:
[media/mobile.png](media/mobile.png). The full email: [media/note.png](media/note.png). The sample ADR:
[public/landing/adr.pdf](public/landing/adr.pdf).

## How it works

| Step | What happens (`templates/_shared/bake.ts`) |
|---|---|
| **Read** | `parseCandidates()`: npm names, `pypi:` names, npmjs.com and pypi.org links (PyPI names normalised). |
| **Fetch** | deps.dev v3 for each: the package's versions (and the default one), that version's licences, advisories, attestations and SLSA provenance, its resolved dependency graph, and the source repo's stars, open issues and OpenSSF Scorecard. npm's last-week downloads (bulk for plain names, one by one for scoped names, which the bulk endpoint doesn't take). PyPI's download stats don't allow browser requests, so PyPI shows "n/a". |
| **Compare** | `table()`: a row per metric; the best is marked only where a direction makes sense and the values differ (ties mark both; licence isn't ranked). |
| **Flag** | `flags()`: deprecated, advisories, no release in 12+ months, no or non-permissive licence, Scorecard Maintained under 5, 25+ packages brought in. |
| **Decide** | `toValues()`: the title ("Use X for …"), "We will use X for …", and consequences from X's own data (licence and packages taken on, its flags, when to revisit). Context and reasons are the team's words. |

## How Hyper Elements is used

The three outputs are **Hyper Elements templates** in `templates/`. The app renders them in the browser
(`src/lib/render-route.ts`, so the site runs on Cloudflare as static files), and the CLI renders the same files.

- **Typed fields with rules:** the status is a `prop.choice` of Nygard's proposed / accepted, two to four candidates
  (`min: 2`), registry a choice of npm / PyPI, the comparison as rows of cells with a `best` flag.
- **`<Document>` + `renderPdf()`** for the one-page ADR in Archivo and Martian Mono: the five parts, the table inside a
  border. The check caught the rows being 1 px wider than the bordered box they sat in (`layout/overflow`), so the
  table now sizes to the inside of its border.
- **`<Email>`** for the team, with lint (`lang`, `contrast`, `link-text`), email client checks and preview text.
- **`<Canvas>` + `renderImage()`** for the card, with `fit` on the title, the package names and every cell, and
  `image/overflow`, `image/glyph` and `image/fit` required.
- **Found while building:** a "✓" in the PDF table was dropped silently (Archivo has no such glyph, and PDFs have no
  glyph check like Canvas's `image/glyph`), so the best cells are marked by colour instead; logged for the library.
- **Values files + CLI:** `npm run sheets` turns `docs/sample.json` into values files with `hyper-elements design new`,
  then renders all three with `hyper-elements render`.

## Run it

Needs Node 22.6+.

```bash
npm install
npm run dev            # http://localhost:3000 (landing) and /compare (the app)
```

```bash
npm test               # candidate parsing and URLs, deps.dev data, flags, the table's best marks, the ADR (5 tests)
npm run check          # check the three templates with their example
npm run sheets         # docs/sample.json → renders/docs/ (ADR PDF, email, card PNG)
npm run sample         # rebuild docs/sample.json from public/samples/
npm run preview:email  # the email as each email client draws it
npm run build && npx wrangler dev   # the static site, served the way Cloudflare does
```

## Sample data

`public/samples/bakeoff-schema.json` is deps.dev's and npm's answers for zod, yup and valibot, read 29 November 2026.
The team, its context and its reasons are made up; the numbers are real.

## License

MIT for the code. Fonts: Archivo and Martian Mono, SIL Open Font License 1.1.
