// The deadline engine from the blog post, reduced to one alert. One step is one sweep: 5 simulated minutes.

export type Part = "sweeper" | "dispatcher" | "primary" | "fallback";
export type Status =
  | "idle"
  | "pending"
  | "claimed"
  | "fallback"
  | "delivered"
  | "escalated";

export type Sim = {
  now: number;
  up: Record<Part, boolean>;
  beat: { sweeper: number; dispatcher: number };
  status: Status;
  due: number;
  lease: number;
  attempts: number;
  /** Why a human has been paged; empty while all is well. */
  pages: string[];
  log: { at: number; text: string }[];
};

const SWEEP = 5;
const LEASE = 10;
const MAX_ATTEMPTS = 3;
const STALE_AFTER = 15;
const GAP_AFTER = 30;

export const initialSim: Sim = {
  now: 0,
  up: { sweeper: true, dispatcher: true, primary: true, fallback: true },
  beat: { sweeper: 0, dispatcher: 0 },
  status: "idle",
  due: 0,
  lease: 0,
  attempts: 0,
  pages: [],
  log: [],
};

const settled = (s: Sim) =>
  s.status === "idle" || s.status === "delivered" || s.status === "escalated";

const say = (s: Sim, text: string): Sim =>
  s.log.at(-1)?.text === text
    ? s
    : { ...s, log: [...s.log, { at: s.now, text }].slice(-5) };

const page = (s: Sim, reason: string): Sim =>
  s.pages.includes(reason)
    ? s
    : say({ ...s, pages: [...s.pages, reason] }, `Human paged: ${reason}.`);

const stalePage = (part: "sweeper" | "dispatcher") =>
  `${part} heartbeat is stale`;

/** False once nothing more can happen without the reader doing something. */
export const isRunning = (s: Sim) =>
  !settled(s)
    ? s.pages.length === 0 || (s.up.sweeper && s.up.dispatcher)
    : (["sweeper", "dispatcher"] as const).some(
        (part) => !s.up[part] && !s.pages.includes(stalePage(part)),
      );

export function sendAlert(s: Sim): Sim {
  return say(
    { ...s, status: "pending", due: s.now, attempts: 0, pages: [], log: [] },
    "Alert is due. It is a row in the outbox.",
  );
}

export function toggle(s: Sim, part: Part): Sim {
  const alive = !s.up[part];
  const next: Sim = { ...s, up: { ...s.up, [part]: alive } };
  if (part === "sweeper" || part === "dispatcher") {
    next.beat = { ...s.beat, [part]: s.now };
    if (alive) next.pages = s.pages.filter((p) => p !== stalePage(part));
  }
  return say(next, `You ${alive ? "restarted" : "killed"} the ${part}${part === "primary" || part === "fallback" ? " channel" : ""}.`);
}

function moveAlert(s: Sim): Sim {
  const { up } = s;

  if (s.status === "pending") {
    if (!up.sweeper) return say(s, "Nobody is sweeping. The row waits.");
    if (!up.dispatcher)
      return say(s, "Sweeper found it, but nobody can claim it. The row waits.");
    return say(
      {
        ...s,
        status: "claimed",
        lease: s.now + LEASE,
        attempts: s.attempts + 1,
      },
      `Dispatcher claimed it with a lease. Attempt ${s.attempts + 1}.`,
    );
  }

  if (s.status === "claimed") {
    if (up.dispatcher && up.primary)
      return say({ ...s, status: "delivered" }, "Delivered, with a receipt.");
    if (up.dispatcher && s.attempts >= MAX_ATTEMPTS)
      return say(
        { ...s, status: "fallback" },
        "Retries exhausted. Trying the fallback channel.",
      );
    if (s.now >= s.lease)
      return say(
        { ...s, status: "pending" },
        `Attempt ${s.attempts} got no receipt. Lease expired, back to pending.`,
      );
    return s;
  }

  if (s.status === "fallback" && up.dispatcher) {
    if (up.fallback)
      return say(
        { ...s, status: "delivered" },
        "Delivered by the fallback channel.",
      );
    return page({ ...s, status: "escalated" }, "both channels failed");
  }

  return s;
}

export function step(prev: Sim): Sim {
  const now = prev.now + SWEEP;
  let s = moveAlert({
    ...prev,
    now,
    beat: {
      sweeper: prev.up.sweeper ? now : prev.beat.sweeper,
      dispatcher: prev.up.dispatcher ? now : prev.beat.dispatcher,
    },
  });

  // The watchdog shares nothing with the code above: it only compares timestamps and receipts
  for (const part of ["sweeper", "dispatcher"] as const)
    if (now - s.beat[part] >= STALE_AFTER) s = page(s, stalePage(part));
  if (!settled(s) && now - s.due > GAP_AFTER)
    s = page(s, "an alert is overdue with no receipt");

  return s;
}
