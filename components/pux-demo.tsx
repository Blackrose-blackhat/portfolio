"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";

const STEP_MS = 900;
const JOBS = ["lint", "typecheck", "unit-tests", "build"];

const BREAKS = [
  {
    label: "a test",
    job: "unit-tests",
    command: "npm test",
    error: "FAIL tests/cart.test.ts\nexpected 90, received 100",
  },
  {
    label: "a type",
    job: "typecheck",
    command: "npx tsc --noEmit",
    error:
      "src/cart.ts(12,3): error TS2322: Type 'string'\nis not assignable to type 'number'.",
  },
  {
    label: "an import",
    job: "build",
    command: "npm run build",
    error: "src/cart.ts\nCannot find module './discount'",
  },
];

const FIX_STEPS = [
  "Creating fix branch…",
  "Running Claude Code…",
  "Committing changes…",
];

const CATS = {
  idle: " /\\_/\\\n( o.o )\n > ^ <",
  watching: " /\\_/\\\n( o.o )~\n > ^ <",
  sad: " /\\_/\\\n( ;.; )\n > ^ <",
  happy: " /\\_/\\\n( ^.^ )~\n > ^ < ♡",
};

const Running = ({ children }: { children: string }) => (
  <div className="text-[#7a5200]">◌ {children}</div>
);

export function PuxDemo() {
  const [pick, setPick] = useState(0);
  // tick 0 is idle; each tick after that is one line of progress
  const [tick, setTick] = useState(0);
  const [fixTick, setFixTick] = useState(0);
  const ref = useRef<HTMLElement>(null);
  const onScreen = useInView(ref);

  const broken = BREAKS[pick];
  const failsAt = JOBS.indexOf(broken.job) + 2;
  const failed = tick >= failsAt;
  const written = tick > failsAt;
  const fixed = fixTick > FIX_STEPS.length;
  const watching = tick > 0 && !written;
  const fixing = fixTick > 0 && !fixed;

  useEffect(() => {
    if (!onScreen || !(watching || fixing)) return;
    const timer = setInterval(
      () => (watching ? setTick : setFixTick)((t) => t + 1),
      STEP_MS,
    );
    return () => clearInterval(timer);
  }, [onScreen, watching, fixing]);

  const push = (next: number) => {
    setPick(next);
    setFixTick(0);
    setTick(1);
  };

  const mood = fixed ? "happy" : failed ? "sad" : tick ? "watching" : "idle";

  return (
    <figure
      ref={ref}
      aria-label="Interactive Pux demo"
      className="my-5 border border-foreground/40 bg-card p-4 sm:p-5 text-[13px] leading-relaxed"
    >
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <span className="mr-1">Push a commit that breaks</span>
        {BREAKS.map(({ label }, i) => (
          <button
            key={label}
            type="button"
            onClick={() => push(i)}
            className={`border border-foreground px-3 py-1.5 font-bold ${
              tick && pick === i
                ? "bg-foreground text-background"
                : "hover:bg-[#f2cb85]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-4 border-t border-border pt-4">
        <div
          aria-hidden
          className="w-[10ch] shrink-0 whitespace-pre leading-tight"
        >
          {CATS[mood]}
        </div>
        <div>
          <div className="font-bold">$ pux watch</div>
          <div className="text-muted-foreground">
            {tick ? "you/shop · a1b2c3d" : "waiting for a push"}
          </div>
        </div>
      </div>

      <div aria-live="polite" className="mt-3 space-y-0.5 sm:min-h-[24rem]">
        {JOBS.slice(0, Math.min(tick, failsAt - 1)).map((job, i) => {
          if (i + 1 === tick) return <Running key={job}>{job}</Running>;
          return job === broken.job ? (
            <div key={job} className="font-bold text-[#a8321f]">
              ✗ {job}
            </div>
          ) : (
            <div key={job} className="text-[#3f6b2f]">
              ✓ {job}
            </div>
          );
        })}

        {failed && !written && <Running>Downloading logs…</Running>}

        {written && (
          <>
            <div className="text-[#3f6b2f]">✓ Wrote .ai-context/failure.md</div>
            <div className="!my-3 whitespace-pre-wrap break-words border-l-2 border-[#a8321f] bg-background p-3">
              {`# CI Failure\n- Pipeline: CI\n- Commit: a1b2c3d\n- Reproduce: ${broken.command}\n\n## Error · ${broken.job}\n${broken.error}\n\n## Likely cause\nChanged files referenced in the error:\n- src/cart.ts`}
            </div>
            {fixTick === 0 && (
              <button
                type="button"
                onClick={() => setFixTick(1)}
                className="bg-foreground text-background px-4 py-2 font-bold"
              >
                Fix it
              </button>
            )}
            {fixing && <Running>{FIX_STEPS[fixTick - 1]}</Running>}
            {fixed && (
              <>
                <div className="text-[#3f6b2f]">
                  ✓ pux/fix-12847291 · 1 file changed by Claude Code
                </div>
                <div className="text-muted-foreground">~ src/cart.ts</div>
              </>
            )}
          </>
        )}
      </div>

      <figcaption className="mt-3 text-xs text-muted-foreground">
        A scripted demo, sped up. The real fix is written by the coding agent
        on your machine.
      </figcaption>
    </figure>
  );
}
