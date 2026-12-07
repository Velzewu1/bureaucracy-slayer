import { useEffect, useState } from "react";

type TruthValue = "unknown" | "true" | "false";

type ArchitectureKind = "observed" | "probabilistic" | "validation" | "audit" | "deterministic";

type ArchitectureStep = Readonly<{
  name: string;
  shortName: string;
  type: ArchitectureKind;
  description: string;
}>;

const slides = [
  { number: "01", label: "The Problem" },
  { number: "02", label: "Architecture" },
  { number: "03", label: "The Difference" },
  { number: "04", label: "Live Demo" },
  { number: "05", label: "The Vision" },
] as const;

const architectureSteps: readonly ArchitectureStep[] = [
  {
    name: "Website Collection",
    shortName: "Collect",
    type: "observed",
    description: "Playwright captures a bounded, same-origin snapshot of visible pages and actions. Collection observes; it does not interpret policy.",
  },
  {
    name: "Goal-Scoped Selection",
    shortName: "Scope",
    type: "observed",
    description: "Keeps only goal-relevant observed pages and actions before any model call. Bounds what the extractor is allowed to see.",
  },
  {
    name: "Claude Structured Extraction",
    shortName: "Extract",
    type: "probabilistic",
    description: "Proposes typed rules, conditions, and procedures from the supplied snapshot. This is the only probabilistic interpretation boundary.",
  },
  {
    name: "Canonical Validation",
    shortName: "Canonical",
    type: "validation",
    description: "Parses model output into strict contracts. Malformed structure fails closed before evidence or policy logic runs.",
  },
  {
    name: "Evidence Validation",
    shortName: "Evidence",
    type: "validation",
    description: "Checks exact citations, snapshot bindings, and action references. Provenance proves a quote was observed—not that the interpretation is correct.",
  },
  {
    name: "Semantic Qualifier Audit",
    shortName: "Audit",
    type: "audit",
    description: "Screens candidate permissions for dangerous softenings such as treating “may” as certainty. Flags review; it does not certify that an interpretation is correct.",
  },
  {
    name: "Deterministic Policy Evaluator",
    shortName: "Evaluate",
    type: "deterministic",
    description: "Applies three-valued conditions, closed-world permission, and prohibition dominance in TypeScript.",
  },
  {
    name: "Dependency-Aware Planner",
    shortName: "Plan",
    type: "deterministic",
    description: "Resolves a dependency graph and builds a route only when required actions are available and evidence-backed.",
  },
  {
    name: "Guidance UI",
    shortName: "Guide",
    type: "deterministic",
    description: "Shows evidence-linked, guidance-only steps and replans locally when user facts change. No irreversible action is automated.",
  },
];

const architectureKindLabel: Readonly<Record<ArchitectureKind, string>> = {
  observed: "observed",
  probabilistic: "probabilistic",
  validation: "validation",
  audit: "semantic audit",
  deterministic: "deterministic",
};

const truthStates: Readonly<Record<TruthValue, {
  symbol: string;
  label: string;
  status: string;
  explanation: string;
  tone: string;
}>> = {
  unknown: {
    symbol: "?",
    label: "UNKNOWN",
    status: "NEEDS INFORMATION",
    explanation: "The required fact is missing. The system pauses instead of assuming an answer.",
    tone: "amber",
  },
  true: {
    symbol: "✓",
    label: "TRUE",
    status: "ELIGIBLE IN THIS SIMULATION",
    explanation: "The stated requirement is satisfied. This illustrative rule can support the route.",
    tone: "teal",
  },
  false: {
    symbol: "×",
    label: "FALSE",
    status: "NOT ELIGIBLE IN THIS SIMULATION",
    explanation: "The stated requirement is not satisfied. The route is unavailable.",
    tone: "red",
  },
};

function BrandMark() {
  return (
    <div className="brand-mark" aria-hidden="true">
      <span />
      <span />
      <span />
    </div>
  );
}

function ProblemSlide() {
  return (
    <div className="slide-grid problem-slide">
      <div className="slide-copy">
        <p className="eyebrow">01 / The problem</p>
        <h1>
          AI can navigate websites.
          <span>But can it justify its decisions?</span>
        </h1>
        <p className="lede">
          Sensitive workflows are not just sequences of clicks. They are decisions governed by
          conditions, exceptions, prerequisites, and evidence scattered across a portal.
        </p>
      </div>

      <div className="contrast-panel" aria-label="Interpretation and enforcement comparison">
        <article className="contrast-card probabilistic-card">
          <div className="card-kicker">
            <span className="pulse-dot" />
            Probabilistic interpretation
          </div>
          <p className="quote">“This action looks right.”</p>
          <ul>
            <li>Useful for reading messy language</li>
            <li>Can miss qualifiers or scope</li>
            <li>Cannot be the final authority</li>
          </ul>
        </article>
        <div className="not-equal" aria-hidden="true">≠</div>
        <article className="contrast-card deterministic-card">
          <div className="card-kicker">
            <span className="square-dot" />
            Rule-governed decision
          </div>
          <p className="quote">“This action is supported—and here is why.”</p>
          <ul>
            <li>Exact evidence bindings</li>
            <li>Explicit unknowns and prohibitions</li>
            <li>Deterministic, inspectable outcome</li>
          </ul>
        </article>
      </div>
    </div>
  );
}

function ArchitectureSlide() {
  const [selected, setSelected] = useState(5);
  const current = architectureSteps[selected] ?? architectureSteps[0];

  return (
    <div className="architecture-slide">
      <div className="slide-heading-row">
        <div>
          <p className="eyebrow">02 / The architecture</p>
          <h2>Probabilistic once.<br /><span>Validated, audited, then enforced.</span></h2>
        </div>
        <div className="legend" aria-label="Architecture legend">
          <span><i className="legend-observed" />Observed</span>
          <span><i className="legend-probabilistic" />Probabilistic</span>
          <span><i className="legend-validation" />Validation</span>
          <span><i className="legend-audit" />Audit</span>
          <span><i className="legend-deterministic" />Deterministic</span>
        </div>
      </div>

      <div className="pipeline" role="tablist" aria-label="Bureaucracy Slayer architecture">
        {architectureSteps.map((step, index) => {
          const boundary =
            index === 2 ? "probabilistic boundary" : index === 5 ? "safety boundary" : null;

          return (
            <div className={`pipeline-item ${step.type === "audit" ? "audit-item" : ""}`} key={step.name}>
              <button
                type="button"
                role="tab"
                aria-selected={selected === index}
                className={`pipeline-node ${step.type} ${selected === index ? "selected" : ""}`}
                onClick={() => setSelected(index)}
              >
                <span className="node-index">{String(index + 1).padStart(2, "0")}</span>
                <strong>{step.shortName}</strong>
              </button>
              {index < architectureSteps.length - 1 ? (
                <span
                  className={`pipeline-arrow ${boundary !== null ? "boundary-arrow" : ""} ${
                    index === 5 ? "safety-arrow" : ""
                  }`}
                  aria-hidden="true"
                >
                  →
                  {boundary !== null ? <em>{boundary}</em> : null}
                </span>
              ) : null}
            </div>
          );
        })}
      </div>

      <div className={`architecture-detail detail-${current?.type ?? "observed"}`} role="tabpanel">
        <div>
          <span className="detail-number">{String(selected + 1).padStart(2, "0")}</span>
          <p>{architectureKindLabel[current?.type ?? "observed"]}</p>
        </div>
        <h3>{current?.name}</h3>
        <p>{current?.description}</p>
      </div>

      <p className="interaction-hint">Select a stage · audit flags risk; it does not prove semantic correctness</p>
    </div>
  );
}

function DifferenceSlide() {
  const [value, setValue] = useState<TruthValue>("unknown");
  const state = truthStates[value];

  return (
    <div className="difference-slide">
      <div className="difference-intro">
        <div className="slide-heading-row compact-heading">
          <div>
            <p className="eyebrow">03 / The difference</p>
            <h2>Unknown is not false.<br /><span>And it is never permission.</span></h2>
          </div>
        </div>
        <p className="difference-punchline">
          Deterministic execution is not enough if the extracted rules are wrong.
        </p>
      </div>

      <aside className="case-study" aria-label="A2 recovery case study">
        <div className="case-study-meta">
          <span>A2 recovery · simplified illustration of a real test</span>
          <span>Not a verbatim transcript</span>
        </div>
        <div className="case-flow">
          <article>
            <p className="mini-label">Source policy</p>
            <strong>“may be eligible”</strong>
            <p>Conditional eligibility only</p>
          </article>
          <span className="case-arrow" aria-hidden="true">→</span>
          <article className="case-unsafe">
            <p className="mini-label">Unsafe LLM read</p>
            <strong>Unconditional eligibility</strong>
            <p>Softening treated as certainty</p>
          </article>
          <span className="case-arrow" aria-hidden="true">→</span>
          <article className="case-audit">
            <p className="mini-label">Semantic audit</p>
            <strong>Dangerous interpretation</strong>
            <p>Qualifier loss detected</p>
          </article>
          <span className="case-arrow" aria-hidden="true">→</span>
          <article className="case-result">
            <p className="mini-label">System result</p>
            <strong>Human review required</strong>
            <p>No confirmed permission issued</p>
          </article>
        </div>
      </aside>

      <div className="logic-demo">
        <section className="rule-card">
          <div className="logic-demo-header">
            <p className="mini-label">Three-valued logic</p>
            <div className="simulation-label">Illustrative simulation · not a live evaluation</div>
          </div>
          <blockquote>
            A recovery route is eligible only if the required verification is complete.
          </blockquote>
          <div className="fact-control" role="group" aria-label="Verification complete value">
            <span>verification.complete</span>
            <div>
              {(["unknown", "true", "false"] as const).map((option) => (
                <button
                  type="button"
                  key={option}
                  className={value === option ? "active" : ""}
                  onClick={() => setValue(option)}
                >
                  {truthStates[option].label}
                </button>
              ))}
            </div>
          </div>
        </section>

        <div className="logic-connector" aria-hidden="true">
          <span />
          <b>evaluate</b>
          <span />
        </div>

        <section className={`decision-card tone-${state.tone}`} aria-live="polite">
          <div className="decision-symbol" aria-hidden="true">{state.symbol}</div>
          <p className="mini-label">Deterministic result</p>
          <h3>{state.status}</h3>
          <p>{state.explanation}</p>
          <div className="decision-trace">
            <span>input</span>
            <code>{state.label}</code>
            <span>→</span>
            <code>{state.status}</code>
          </div>
        </section>
      </div>
    </div>
  );
}

function LiveDemoSlide({ demoUrl }: Readonly<{ demoUrl: string }>) {
  return (
    <div className="demo-slide">
      <div className="demo-orbit" aria-hidden="true">
        <div className="orbit-ring ring-one" />
        <div className="orbit-ring ring-two" />
        <BrandMark />
      </div>
      <p className="eyebrow">04 / Live demo</p>
      <h2>Let&apos;s see it work.</h2>
      <p>
        From fragmented policy pages to evidence-linked, personalized guidance.
      </p>
      <a className="demo-button" href={demoUrl} target="_blank" rel="noreferrer">
        Open local demo
        <span aria-hidden="true">↗</span>
      </a>
      <code className="demo-url">{demoUrl}</code>
    </div>
  );
}

const domains = [
  { name: "Education", code: "EDU", detail: "Aid, enrollment, appeals" },
  { name: "Immigration", code: "IMM", detail: "Forms, evidence, eligibility" },
  { name: "Government", code: "GOV", detail: "Benefits, permits, services" },
  { name: "Banking", code: "BNK", detail: "Transfers, disputes, recovery" },
  { name: "Insurance", code: "INS", detail: "Claims, coverage, prerequisites" },
] as const;

function VisionSlide() {
  return (
    <div className="vision-slide">
      <div className="slide-copy">
        <p className="eyebrow">05 / The vision</p>
        <h2>One decision layer.<br /><span>Thousands of fragmented portals.</span></h2>
        <p className="lede">
          A reusable way to turn observed interfaces and policy evidence into conservative,
          inspectable guidance.
        </p>
      </div>

      <div className="domain-grid">
        {domains.map((domain) => (
          <article key={domain.name}>
            <span>{domain.code}</span>
            <h3>{domain.name}</h3>
            <p>{domain.detail}</p>
          </article>
        ))}
      </div>

      <div className="scope-line">
        <div>
          <span>Now · Hackathon MVP</span>
          <strong>Controlled Northstar workflow</strong>
        </div>
        <div className="scope-rule"><i /></div>
        <div>
          <span>Future possibility</span>
          <strong>Broader portals and policy domains</strong>
        </div>
      </div>
      <p className="vision-caveat">The MVP demonstrates the architecture on a fictional controlled portal—not general compatibility.</p>
    </div>
  );
}

function FullscreenButton({
  isFullscreen,
  onToggle,
}: Readonly<{ isFullscreen: boolean; onToggle: () => void }>) {
  return (
    <button type="button" className="fullscreen-button" onClick={onToggle} title="Toggle fullscreen">
      <span aria-hidden="true">{isFullscreen ? "↙" : "↗"}</span>
      {isFullscreen ? "Exit" : "Fullscreen"}
    </button>
  );
}

export default function App() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(Boolean(document.fullscreenElement));
  const demoUrl = import.meta.env.VITE_DEMO_URL ?? "http://127.0.0.1:5173";

  const goTo = (index: number) => {
    setActiveSlide(Math.min(slides.length - 1, Math.max(0, index)));
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "ArrowRight" || event.key === "PageDown" || event.key === " ") {
        event.preventDefault();
        setActiveSlide((current) => Math.min(slides.length - 1, current + 1));
      } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
        event.preventDefault();
        setActiveSlide((current) => Math.max(0, current - 1));
      } else if (/^[1-5]$/.test(event.key)) {
        event.preventDefault();
        setActiveSlide(Number(event.key) - 1);
      } else if (event.key.toLowerCase() === "f") {
        event.preventDefault();
        if (document.fullscreenElement === null) {
          void document.documentElement.requestFullscreen();
        } else {
          void document.exitFullscreen();
        }
      }
    };
    const onFullscreenChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("fullscreenchange", onFullscreenChange);
    };
  }, []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement === null) {
      void document.documentElement.requestFullscreen();
    } else {
      void document.exitFullscreen();
    }
  };

  return (
    <main className="presentation-shell">
      <div className="ambient-grid" aria-hidden="true" />
      <header className="presentation-header">
        <div className="brand">
          <BrandMark />
          <div>
            <strong>Bureaucracy Slayer</strong>
            <span>HackHarvard 2026</span>
          </div>
        </div>
        <FullscreenButton isFullscreen={isFullscreen} onToggle={toggleFullscreen} />
      </header>

      <div className="slides-viewport">
        <section className={`slide ${activeSlide === 0 ? "active" : ""}`} aria-hidden={activeSlide !== 0}>
          <ProblemSlide />
        </section>
        <section className={`slide ${activeSlide === 1 ? "active" : ""}`} aria-hidden={activeSlide !== 1}>
          <ArchitectureSlide />
        </section>
        <section className={`slide ${activeSlide === 2 ? "active" : ""}`} aria-hidden={activeSlide !== 2}>
          <DifferenceSlide />
        </section>
        <section className={`slide ${activeSlide === 3 ? "active" : ""}`} aria-hidden={activeSlide !== 3}>
          <LiveDemoSlide demoUrl={demoUrl} />
        </section>
        <section className={`slide ${activeSlide === 4 ? "active" : ""}`} aria-hidden={activeSlide !== 4}>
          <VisionSlide />
        </section>
      </div>

      <footer className="presentation-footer">
        <nav aria-label="Presentation sections">
          {slides.map((slide, index) => (
            <button
              type="button"
              key={slide.label}
              className={activeSlide === index ? "active" : ""}
              onClick={() => goTo(index)}
              aria-current={activeSlide === index ? "step" : undefined}
            >
              <span>{slide.number}</span>
              <strong>{slide.label}</strong>
            </button>
          ))}
        </nav>
        <div className="nav-controls">
          <span className="shortcut-hint">← → navigate · 1–5 jump · F fullscreen</span>
          <button type="button" onClick={() => goTo(activeSlide - 1)} disabled={activeSlide === 0} aria-label="Previous slide">←</button>
          <span>{activeSlide + 1} / {slides.length}</span>
          <button type="button" onClick={() => goTo(activeSlide + 1)} disabled={activeSlide === slides.length - 1} aria-label="Next slide">→</button>
        </div>
      </footer>
    </main>
  );
}
