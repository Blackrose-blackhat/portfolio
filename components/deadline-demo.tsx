"use client";

import { useEffect, useRef, useState } from "react";
import { MotionConfig, motion, useInView } from "motion/react";
import {
  type Part,
  type Status,
  initialSim,
  isRunning,
  sendAlert,
  step,
  toggle,
} from "@/lib/deadline-sim";

const STEP_MS = 1100;

const STATIONS: { name: string; part?: Part; holds?: Status }[] = [
  { name: "Outbox", holds: "pending" },
  { name: "Sweeper", part: "sweeper" },
  { name: "Dispatcher", part: "dispatcher", holds: "claimed" },
  { name: "Primary channel", part: "primary" },
  { name: "Fallback channel", part: "fallback", holds: "fallback" },
  { name: "Subscriber", holds: "delivered" },
];

const clock = (minutes: number) => {
  const t = 9 * 60 + minutes;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(Math.floor(t / 60) % 24)}:${pad(t % 60)}`;
};

const Alert = () => (
  <motion.span
    layoutId="deadline-alert"
    transition={{ duration: 0.5, ease: "easeInOut" }}
    className="inline-block bg-[#ffae21] px-1.5 text-xs font-bold leading-5"
  >
    alert
  </motion.span>
);

export function DeadlineDemo() {
  const [sim, setSim] = useState(initialSim);
  const ref = useRef<HTMLElement>(null);
  const onScreen = useInView(ref);
  const running = onScreen && isRunning(sim);
  const paged = sim.pages.length > 0;
  const inFlight = ["pending", "claimed", "fallback"].includes(sim.status);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setSim(step), STEP_MS);
    return () => clearInterval(timer);
  }, [running]);

  return (
    <MotionConfig reducedMotion="user">
      <figure
        ref={ref}
        aria-label="Interactive deadline engine"
        className="my-8 border border-foreground/40 bg-card p-4 sm:p-5 text-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <button
            type="button"
            disabled={inFlight}
            onClick={() => setSim(sendAlert)}
            className="bg-foreground text-background px-4 py-2 font-bold disabled:opacity-40"
          >
            {sim.status === "idle" ? "Send an alert" : "Send another"}
          </button>
          <span className="tabular-nums text-muted-foreground">
            {clock(sim.now)}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {STATIONS.map(({ name, part, holds }) => {
            const dead = part && !sim.up[part];
            return (
              <div
                key={name}
                className={`flex flex-col justify-between gap-1 min-h-[6.5rem] border p-2.5 ${
                  dead
                    ? "border-dashed border-[#a8321f] bg-[#f0cfc6]/50"
                    : "border-border bg-background"
                }`}
              >
                <span className={dead ? "line-through" : ""}>{name}</span>
                <span className="h-5">
                  {holds === sim.status && <Alert />}
                </span>
                {part ? (
                  <button
                    type="button"
                    onClick={() => setSim((s) => toggle(s, part))}
                    aria-label={`${dead ? "Restart" : "Kill"} ${name}`}
                    className="self-start py-1 underline underline-offset-4 text-[#a8321f] hover:text-foreground"
                  >
                    {dead ? "restart" : "kill"}
                  </button>
                ) : (
                  <span className="py-1 text-muted-foreground">
                    {holds === "pending"
                      ? "a database row"
                      : sim.status === "delivered"
                        ? "knows"
                        : "needs to know"}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        <div
          className={`mt-2 flex flex-wrap items-center gap-x-2 border p-2.5 ${
            paged
              ? "border-[#a8321f] bg-[#f0cfc6]"
              : "border-dashed border-border"
          }`}
        >
          <strong>Watchdog</strong>
          <span>
            {paged ? `paged a human: ${sim.pages.join("; ")}` : "sees no problem"}
          </span>
          {sim.status === "escalated" && <Alert />}
        </div>

        <ol
          aria-live="polite"
          className="!mb-0 !pl-0 mt-4 min-h-[8.5rem] list-none"
        >
          {sim.log.length === 0 && (
            <li className="!mb-1 !text-sm">
              Send an alert, then kill something while it is moving.
            </li>
          )}
          {sim.log.map(({ at, text }, i) => (
            <li key={`${at}-${i}-${text}`} className="!mb-1 !text-sm">
              <span className="tabular-nums text-muted-foreground">
                {clock(at)}
              </span>{" "}
              {text}
            </li>
          ))}
        </ol>
      </figure>
    </MotionConfig>
  );
}
