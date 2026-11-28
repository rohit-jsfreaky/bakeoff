import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight, File06, GitBranch01, Image01, Mail01, Package, ShieldTick, TrendUp01 } from "@untitledui/icons";
import { Logo } from "@/components/Logo";

const WRAP = "mx-auto max-w-[1200px] px-6";

export default function Home() {
  return (
    <div className="bg-paper text-ink">
      <Nav />
      <Hero />
      <Why />
      <Example />
      <Reads />
      <Adr />
      <Outputs />
      <Faq />
      <Close />
    </div>
  );
}

function Nav() {
  return (
    <header className="sticky top-0 z-30 bg-paper/95 backdrop-blur border-b border-line">
      <div className={`${WRAP} h-16 flex items-center gap-4 md:gap-8`}>
        <Link href="/" className="flex items-center gap-2 font-extrabold text-[19px]">
          <Logo /> Bakeoff
        </Link>
        <nav className="hidden md:flex gap-6 text-[15px] text-muted">
          <a href="#why" className="hover:text-ink">Why</a>
          <a href="#example" className="hover:text-ink">Example</a>
          <a href="#reads" className="hover:text-ink">What it checks</a>
          <a href="#adr" className="hover:text-ink">The ADR</a>
          <a href="#faq" className="hover:text-ink">FAQ</a>
        </nav>
        <div className="flex-1" />
        <Link href="/compare" className="btn btn-ink">
          <span className="hidden sm:inline">Compare packages</span>
          <span className="sm:hidden">Start</span> <ArrowRight size={16} />
        </Link>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="border-b border-line">
      <div className={`${WRAP} pt-16 md:pt-24 grid lg:grid-cols-[1fr_1.1fr] gap-12 items-center`}>
        <div>
          <p className="label">For tech leads and the developer who has to pick</p>
          <h1 className="mt-5 font-extrabold text-[44px] md:text-[66px] leading-[1.03] tracking-[-0.03em]">Compare the packages. Write the decision down.</h1>
          <p className="mt-6 text-[19px] leading-relaxed text-ink-2 max-w-[540px]">
            Put two to four npm or PyPI packages side by side on live data: downloads, releases, what they bring in, advisories, licence, OpenSSF Scorecard. Pick one, and Bakeoff writes the Architecture Decision Record, the email to the team and a card for the channel.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/compare" className="btn btn-ink !px-5 !py-3 !text-[16px]">
              Compare packages <ArrowRight size={17} />
            </Link>
            <a href="/landing/adr.pdf" className="btn btn-line !px-5 !py-3 !text-[16px]">
              Sample ADR (PDF)
            </a>
          </div>
        </div>
        <Image src="/landing/card.png" alt="The bake-off card: zod, yup and valibot compared, zod chosen" width={1200} height={630} priority className="w-full h-auto rounded-xl border border-line shadow-[0_30px_70px_-34px_rgb(15_23_42/0.45)]" />
      </div>
      <div className={`${WRAP} mt-14`}>
        <figure className="rounded-t-xl border border-b-0 border-rule bg-wash p-2.5 pb-0">
          <Image src="/landing/desk.png" alt="Bakeoff comparing zod, yup and valibot, with the decision fields on the left" width={1440} height={900} className="w-full h-auto rounded-t-lg border border-b-0 border-line" />
        </figure>
      </div>
    </section>
  );
}

const QUOTES = [
  { q: "When you need to add a package to a project do you actually check the github stars, last commit date, open issues, bus factor, etc or do you just grab whatever the top stackoverflow answer says", who: "Asked in r/webdev", href: "https://www.reddit.com/r/webdev/comments/1ruslk4/", where: "r/webdev" },
  { q: "My measurement of maintained tends to be a heuristic of: date of last commit, number of open issues, number of open PRs.", who: "On vetting new dependencies", href: "https://www.reddit.com/r/node/comments/1ktsa19/", where: "r/node" },
  { q: "Glad to hear someone mention license checks. My swag for the percentile that actually does check? ~10% maybe?", who: "The same thread", href: "https://www.reddit.com/r/node/comments/1ktsa19/", where: "r/node" },
];

function Why() {
  return (
    <section id="why" className="border-b border-line bg-wash">
      <div className={`${WRAP} py-20 md:py-28`}>
        <Head n="01" eyebrow="Why" title="Choosing takes ten tabs. Remembering why takes a record.">
          Picking a library means checking the registry, the repo, the advisories and the licence for each candidate. Then the reasons live in one person&apos;s head, and a year later nobody knows why it&apos;s yup and not zod.
        </Head>
        <div className="mt-12 grid md:grid-cols-3 gap-4">
          {QUOTES.map((x) => (
            <blockquote key={x.q} className="bg-paper border border-line rounded-xl p-6 flex flex-col">
              <p className="text-[18px] font-semibold leading-snug flex-1">&ldquo;{x.q}&rdquo;</p>
              <footer className="mt-5 text-[14px] text-muted">
                {x.who}.{" "}
                <a className="underline underline-offset-2 hover:text-ink" href={x.href}>
                  {x.where}
                </a>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}

function Example() {
  return (
    <section id="example" className="border-b border-line">
      <div className={`${WRAP} py-20 md:py-28 grid lg:grid-cols-[1fr_1fr] gap-12 items-center`}>
        <Head n="02" eyebrow="A real bake-off" title="zod, yup or valibot, on 29 November 2026.">
          All three MIT, none with known advisories. zod: 438.5M downloads a week, released 48 days ago, brings in nothing, Scorecard 5.1. valibot: 33M, released 3 months ago, brings in nothing, not scored yet. yup: 15.2M, no release for 14 months, brings in 4 packages, and its Scorecard Maintained check is 0/10. The sample team chose zod; the ADR says why, and what that commits them to.
        </Head>
        <Image src="/landing/adr.png" alt="The ADR PDF: context, the comparison table, decision and consequences" width={1241} height={1754} className="w-full max-w-[520px] mx-auto h-auto rounded-xl border border-line shadow-[0_24px_60px_-34px_rgb(15_23_42/0.4)]" />
      </div>
    </section>
  );
}

const READS: Array<[ReactNode, string, string]> = [
  [<TrendUp01 key="t" size={20} />, "Use and activity", "Weekly downloads from npm, the latest release and when, and how many versions in the last year, from deps.dev."],
  [<Package key="p" size={20} />, "What it brings in", "The latest version's resolved dependency graph: how many packages come with it, and how many directly."],
  [<ShieldTick key="s" size={20} />, "Safety", "Known advisories on the latest version, its licence, and whether its build has verified provenance."],
  [<GitBranch01 key="g" size={20} />, "The project", "The source repo's stars and open issues, and its OpenSSF Scorecard, including the Maintained check."],
];

function Reads() {
  return (
    <section id="reads" className="border-b border-line bg-wash">
      <div className={`${WRAP} py-20 md:py-28`}>
        <Head n="03" eyebrow="What it checks" title="The ten tabs, in one table.">
          Green marks the best in each row where there is one (a tie marks both; licence isn&apos;t ranked). Anything worth a second look is flagged: no release in a year, advisories, a licence that isn&apos;t permissive, a low Maintained score, a deprecated version.
        </Head>
        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {READS.map(([icon, t, d]) => (
            <div key={t} className="bg-paper border border-line rounded-xl p-6">
              <span className="grid place-items-center size-11 rounded-lg bg-mint text-green">{icon}</span>
              <h3 className="mt-4 font-extrabold text-[18px]">{t}</h3>
              <p className="mt-2 text-[15px] text-ink-2 leading-relaxed">{d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Adr() {
  const parts = [
    ["Title", "A short noun phrase: “Use zod for request validation in the API”."],
    ["Status", "Proposed until the team agrees, then accepted."],
    ["Context", "The forces at play, in your words, plus the bake-off table."],
    ["Decision", "In full sentences, active voice: “We will use zod for …”."],
    ["Consequences", "All of them: the licence and packages you take on, anything flagged, when to revisit."],
  ];
  return (
    <section id="adr" className="border-b border-line">
      <div className={`${WRAP} py-20 md:py-28`}>
        <Head n="04" eyebrow="The ADR" title="Michael Nygard's five parts, one or two pages.">
          The Architecture Decision Record format from Nygard&apos;s 2011 post, the one many teams keep in a docs/adr folder. Bakeoff fills the evidence; you write the context and the reason.
        </Head>
        <ol className="mt-12 grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {parts.map(([t, d], i) => (
            <li key={t} className="border-t-4 border-ink pt-5">
              <span className="font-mono text-[14px] text-green">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-2 font-extrabold text-[18px]">{t}</h3>
              <p className="mt-2 text-[15px] text-ink-2 leading-relaxed">{d}</p>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-[14px] text-muted">
          Source:{" "}
          <a className="underline underline-offset-2 hover:text-ink" href="https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions">
            Michael Nygard, Documenting Architecture Decisions
          </a>
          .
        </p>
      </div>
    </section>
  );
}

function Outputs() {
  return (
    <section id="outputs" className="border-b border-line bg-wash">
      <div className={`${WRAP} py-20 md:py-28`}>
        <Head n="05" eyebrow="What you get" title="An ADR, an email and a card.">
          Three Hyper Elements templates, rendered in your browser or from the command line.
        </Head>
        <div className="mt-12 grid md:grid-cols-12 gap-4">
          <Tile className="md:col-span-5 md:row-span-2" icon={<File06 size={17} />} name="The ADR" note="A4 PDF · for docs/adr or the wiki">
            <Image src="/landing/adr.png" alt="The ADR PDF" width={1241} height={1754} className="w-full h-auto rounded-lg border border-line" />
          </Tile>
          <Tile className="md:col-span-7" icon={<Image01 size={17} />} name="The card" note="1200 × 630 PNG for the team channel">
            <Image src="/landing/card.png" alt="The bake-off card" width={1200} height={630} className="w-full h-auto rounded-lg border border-line" />
          </Tile>
          <Tile className="md:col-span-7" icon={<Mail01 size={17} />} name="The team email" note="What we chose, why, the numbers, what it means">
            <div className="h-[300px] overflow-hidden rounded-lg border border-line bg-wash">
              <Image src="/landing/note.png" alt="Email: the decision for the team" width={745} height={980} className="w-full h-auto" />
            </div>
          </Tile>
        </div>
      </div>
    </section>
  );
}

function Tile({ className = "", icon, name, note, children }: { className?: string; icon: ReactNode; name: string; note: string; children: ReactNode }) {
  return (
    <div className={`min-w-0 bg-paper border border-line rounded-2xl p-5 md:p-6 flex flex-col gap-5 ${className}`}>
      <div className="flex items-center gap-3">
        <span className="grid place-items-center size-10 shrink-0 rounded-lg bg-ink text-white">{icon}</span>
        <div className="min-w-0">
          <p className="font-extrabold text-[17px] leading-tight">{name}</p>
          <p className="text-[13px] text-muted">{note}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

const FAQ = [
  ["Where does the data come from?", "deps.dev (Google's Open Source Insights) for versions, release dates, licences, advisories, provenance, the dependency graph, and the source repo's stars and OpenSSF Scorecard; npm's download counts for npm packages. Your browser asks both directly."],
  ["Why no downloads for PyPI?", "PyPI's download statistics (pypistats) don't allow requests from a web page, so PyPI packages show the other checks and “n/a” for downloads."],
  ["Does the most downloads win?", "No. Green only marks the best number in a row. The decision is yours, in your words; the ADR records the numbers you made it on."],
  ["What's the OpenSSF Scorecard?", "An automated check of a repo's security practices (code review, maintenance, branch protection and more), scored out of 10. Some projects aren't scored yet; that's shown, not guessed."],
  ["Can it compare across ecosystems?", "Yes, npm and PyPI side by side, though downloads only show for npm."],
  ["Is anything stored?", "No. The ADR, email and card are made in your browser."],
] as const;

function Faq() {
  return (
    <section id="faq" className="border-b border-line">
      <div className={`${WRAP} py-20 md:py-28 grid md:grid-cols-[360px_1fr] gap-12`}>
        <div className="md:sticky md:top-28 self-start">
          <Head n="06" eyebrow="FAQ" title="Before you npm install." />
        </div>
        <div className="border-t-2 border-ink">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group border-b border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-semibold text-[18px]">
                {q}
                <span className="grid place-items-center size-8 shrink-0 rounded-md bg-mint text-green text-[18px] font-bold transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="pb-6 pr-12 text-[16px] text-ink-2 leading-relaxed">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Close() {
  return (
    <>
      <section className="bg-ink text-white">
        <div className={`${WRAP} py-16 md:py-20 grid md:grid-cols-[1fr_auto] gap-8 items-end`}>
          <div>
            <p className="label !text-white/60">07 · Start</p>
            <h2 className="mt-3 font-extrabold text-[38px] md:text-[56px] leading-[1.05] tracking-[-0.025em] max-w-[780px]">Next year&apos;s team will want to know why.</h2>
          </div>
          <Link href="/compare" className="btn bg-white !text-ink hover:bg-white/90 !px-6 !py-3.5 !text-[16px]">
            Compare packages <ArrowRight size={17} />
          </Link>
        </div>
      </section>
      <footer className={`${WRAP} py-10 flex flex-col md:flex-row gap-3 justify-between text-[13.5px] text-muted`}>
        <span className="flex items-center gap-2 font-extrabold text-[18px] text-ink">
          <Logo size={22} /> Bakeoff
        </span>
        <p className="max-w-[720px] md:text-right">
          Built with{" "}
          <a className="underline underline-offset-2 hover:text-ink inline-flex items-center gap-0.5" href="https://github.com/hyper-elements/hyper-elements">
            Hyper Elements <ArrowUpRight size={12} />
          </a>
          . Data from deps.dev and npm. Not affiliated with them or with any package named. The sample team is made up; the numbers are real.
        </p>
      </footer>
    </>
  );
}

function Head({ n, eyebrow, title, children }: { n: string; eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <div className="max-w-[820px]">
      <p className="label">
        <span className="text-green">{n}</span> · {eyebrow}
      </p>
      <h2 className="mt-4 font-extrabold text-[36px] md:text-[50px] leading-[1.06] tracking-[-0.025em]">{title}</h2>
      {children ? <p className="mt-5 text-[18px] leading-relaxed text-ink-2">{children}</p> : null}
    </div>
  );
}
