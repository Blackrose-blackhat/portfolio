"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

const INK = "#1f1b16";
const PAPER = "#f1ebe1";
const AMBER = "#f6c668";
const STONE = "#d9cdbb";
const CLAY = "#e39a86";

// The board is drawn in key units (u across, v toward you, z up) and projected with these axes
const ORIGIN = { x: 706, y: 438 };
const U = { x: 33.5, y: -13.2 };
const V = { x: 19.5, y: 24.2 };
const Z = 39;

const CAP = 0.46;
const PRESSED = 0.14;
const COLS = 12;
const ROWS = 4;

type Key = { id: string; label: string; u: number; v: number; w: number };

const LAYOUT: [id: string, width?: number, label?: string][][] = [
  [["escape", 1, "esc"], ..."qwertyuiop".split("").map((c): [string] => [c]), ["backspace", 1, "del"]],
  [["tab", 1.25, "tab"], ..."asdfghjkl".split("").map((c): [string] => [c]), ["enter", 1.75, "enter"]],
  [["shift", 1.75, "shift"], ..."zxcvbnm,.".split("").map((c): [string] => [c]), ["/", 1.25]],
  [["control", 1.25, "ctrl"], ["alt", 1.25, "alt"], ["meta", 1.25, "cmd"], [" ", 5.25, ""], ["fn", 1, "fn"], ["arrowleft", 1, "←"], ["arrowright", 1, "→"]],
];

const KEYS: Key[] = LAYOUT.flatMap((row, v) => {
  let u = 0;
  return row.map(([id, w = 1, label = id.toUpperCase()]) => {
    const key = { id, label, u, v, w };
    u += w;
    return key;
  });
});

// Far keys first, so nearer ones cover them
const DRAW_ORDER = KEYS.map((_, i) => i).sort(
  (a, b) => KEYS[a].v - KEYS[b].v || KEYS[b].u - KEYS[a].u,
);

// The build, in seconds: base and cable, a wave of switches, a wave of keycaps, then the notes
const BUILD = { cable: 0.3, switches: 0.6, caps: 1.5, wave: 1, exploded: 2.7, notes: 3.1, done: 3.6 };

/** Plays one of the kb-* animations in globals.css while the board is being built. */
const enter = (name: string, delay: number) => ({
  className: `kb-${name}`,
  style: { "--kb-delay": `${delay.toFixed(2)}s` } as CSSProperties,
});

/** 0 at the far left corner, 1 at the near right one. */
const waveAt = ({ u, v, w }: Key) => (u + w / 2 + v * 1.5) / (COLS + ROWS * 1.5);

const SHORTCUTS = new Set(["m", "w", "b"]);

const capColor = ({ id }: Key) => {
  if (SHORTCUTS.has(id)) return AMBER;
  if (id === "enter") return CLAY;
  return id.length > 1 ? STONE : PAPER;
};

const project = (u: number, v: number, z = 0) => ({
  x: ORIGIN.x + u * U.x + v * V.x,
  y: ORIGIN.y + u * U.y + v * V.y - z * Z,
});

const quad = (...corners: [number, number, number][]) =>
  `M${corners
    .map((c) => project(...c))
    .map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`)
    .join("L")}Z`;

/** The three visible faces of a box that narrows by `taper` toward the top. */
function faces(
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  z0: number,
  z1: number,
  taper = 0,
) {
  const [a, b, c, d] = [u0 + taper, v0 + taper * 0.5, u1 - taper, v1 - taper];
  return {
    left: quad([u0, v0, z0], [u0, v1, z0], [a, d, z1], [a, b, z1]),
    front: quad([u0, v1, z0], [u1, v1, z0], [c, d, z1], [a, d, z1]),
    top: quad([a, b, z1], [c, b, z1], [c, d, z1], [a, d, z1]),
  };
}

function capShape({ u, v, w }: Key, height: number, lift = 0) {
  const label = project(u + w / 2, v + 0.45, lift + height);
  return {
    ...faces(u + 0.05, v + 0.05, u + w - 0.05, v + 0.95, lift, lift + height, 0.12),
    label: `matrix(${U.x / 38} ${U.y / 38} ${V.x / 34} ${V.y / 34} ${label.x.toFixed(1)} ${label.y.toFixed(1)})`,
  };
}

function Cap({ k, lift = 0 }: { k: Key; lift?: number }) {
  const shape = capShape(k, CAP, lift);
  const fill = capColor(k);
  return (
    <>
      <path data-face="left" d={shape.left} fill={fill} />
      <path data-face="left" d={shape.left} fill="url(#key-hatch-dark)" />
      <path data-face="front" d={shape.front} fill={fill} />
      <path data-face="front" d={shape.front} fill="url(#key-hatch)" />
      <path data-face="top" d={shape.top} fill={fill} />
      <text
        transform={shape.label}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={k.label.length > 1 ? 10.5 : 17}
        fontWeight={700}
        fill={INK}
        stroke="none"
      >
        {k.label}
      </text>
    </>
  );
}

function Box({ shape, width = 1.8 }: { shape: ReturnType<typeof faces>; width?: number }) {
  return (
    <g strokeWidth={width}>
      <path d={shape.left} fill={PAPER} />
      <path d={shape.left} fill="url(#key-hatch-dark)" />
      <path d={shape.front} fill={PAPER} />
      <path d={shape.front} fill="url(#key-hatch)" />
      <path d={shape.top} fill={PAPER} />
    </g>
  );
}

/** The switch a keycap lands on. Only drawn during the build: a pressed cap is lower than this. */
function Switch({ k }: { k: Key }) {
  const [u, v] = [k.u + k.w / 2, k.v + 0.5];
  return (
    <>
      <Box shape={faces(u - 0.3, v - 0.3, u + 0.3, v + 0.3, 0, 0.24, 0.05)} width={1.2} />
      <path d={faces(u - 0.1, v - 0.1, u + 0.1, v + 0.1, 0.24, 0.38).top} fill={CLAY} strokeWidth={1} />
    </>
  );
}

/** W taken apart above the board: keycap, switch, and the line they drop along. */
function Exploded() {
  const w = KEYS.find((k) => k.id === "w")!;
  const [u, v] = [w.u + 0.5, w.v + 0.5];
  const foot = project(u, v, CAP);
  const head = project(u, v, 4.9);
  const notes = [
    { z: 4.05, text: "keycap" },
    { z: 2.35, text: "switch" },
  ];
  return (
    <>
      <path
        d={`M${foot.x} ${foot.y}L${head.x} ${head.y}`}
        strokeWidth={0.9}
        strokeDasharray="14 4 3 4"
        opacity={0.6}
      />
      <Box shape={faces(u - 0.36, v - 0.36, u + 0.36, v + 0.36, 1.75, 2.1)} width={1.5} />
      <Box shape={faces(u - 0.42, v - 0.42, u + 0.42, v + 0.42, 2.1, 2.2)} width={1.5} />
      <Box shape={faces(u - 0.36, v - 0.36, u + 0.36, v + 0.36, 2.2, 2.55, 0.08)} width={1.5} />
      <Box shape={faces(u - 0.13, v - 0.13, u + 0.13, v + 0.13, 2.55, 2.85)} width={1.3} />
      <g strokeWidth={1.6}>
        <Cap k={w} lift={3.8} />
      </g>
      {notes.map(({ z, text }) => {
        const p = project(u + 0.62, v, z);
        return (
          <g key={text} opacity={0.65}>
            <path d={`M${p.x} ${p.y}h34`} strokeWidth={0.9} />
            <text x={p.x + 41} y={p.y + 4} fontSize={14} fill={INK} stroke="none">
              {text}
            </text>
          </g>
        );
      })}
    </>
  );
}

/** The invitation to type, along the front edge. */
function Notes({ compact }: { compact: boolean }) {
  const [a, b] = [project(-0.35, ROWS + 1.15, -0.5), project(6.7, ROWS + 1.15, -0.5)];
  const mid = project(3.2, ROWS + 1.55, -0.5);
  return (
    <g strokeWidth={0.9} opacity={0.65}>
      <path d={`M${a.x} ${a.y}L${b.x} ${b.y}`} />
      <text
        transform={`matrix(.93 -.366 .366 .93 ${mid.x} ${mid.y})`}
        textAnchor="middle"
        fontSize={compact ? 20 : 14}
        fill={INK}
        stroke="none"
      >
        go on, {compact ? "tap" : "press"} a key
      </text>
    </g>
  );
}

/**
 * A drafted keyboard. Keys sink under the cursor, and when you press the real ones.
 * Once `ready` it builds itself, then types a word to show that it can.
 * `compact` crops to the board, for phones.
 * Mounted already `ready` (coming back to laptop size), it skips the build.
 */
export function KeyboardSketch({
  ready,
  compact = false,
}: {
  ready: boolean;
  compact?: boolean;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const keyRefs = useRef<(SVGGElement | null)[]>([]);
  const heightsRef = useRef(KEYS.map(() => CAP));
  const reduce = useReducedMotion();
  const [built, setBuilt] = useState(ready);
  const building = ready && !built && !reduce;

  useEffect(() => {
    if (!building) return;
    const timer = setTimeout(() => setBuilt(true), BUILD.done * 1000);
    return () => clearTimeout(timer);
  }, [building]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || reduce || !built) return;

    const heights = heightsRef.current;
    const held = new Set<string>();
    const tapped = new Set<string>();
    let hovered: string | undefined;
    let cursor: { u: number; v: number } | null = null;
    let frame = 0;
    let last = 0;

    const target = (k: Key) => {
      if (held.has(k.id) || tapped.has(k.id) || hovered === k.id) return PRESSED;
      if (!cursor) return CAP;
      const du = Math.max(k.u - cursor.u, 0, cursor.u - k.u - k.w);
      const dv = Math.max(k.v - cursor.v, 0, cursor.v - k.v - 1);
      return CAP - (CAP - PRESSED) * Math.exp(-(du * du + dv * dv) / 0.35);
    };

    const tick = (now: number) => {
      const elapsed = last ? now - last : 16;
      last = now;
      let moving = false;
      KEYS.forEach((k, i) => {
        const gap = target(k) - heights[i];
        if (Math.abs(gap) < 0.002) return;
        moving = true;
        // Down fast, up slower, like a real switch
        heights[i] += gap * (1 - Math.exp(-elapsed / (gap < 0 ? 28 : 95)));
        const shape = capShape(k, heights[i]);
        const node = keyRefs.current[i];
        node
          ?.querySelectorAll<SVGPathElement>("[data-face]")
          .forEach((path) =>
            path.setAttribute(
              "d",
              shape[path.dataset.face as "left" | "front" | "top"],
            ),
          );
        node?.querySelector("text")?.setAttribute("transform", shape.label);
      });
      frame = moving ? requestAnimationFrame(tick) : 0;
      if (!moving) last = 0;
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const onMove = (event: PointerEvent) => {
      const matrix = svg.getScreenCTM();
      if (!matrix) return;
      const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(
        matrix.inverse(),
      );
      const x = p.x - ORIGIN.x;
      const y = p.y - ORIGIN.y + CAP * Z;
      const det = U.x * V.y - V.x * U.y;
      cursor = { u: (x * V.y - V.x * y) / det, v: (U.x * y - x * U.y) / det };
      // Pointing at a menu link presses its shortcut
      hovered =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>("[data-key]")?.dataset.key
          : undefined;
      wake();
    };
    // A tap can be over before a frame is drawn, so it holds its key down for a moment
    const onTap = (event: PointerEvent) => {
      if (event.pointerType === "mouse") return;
      onMove(event);
      if (!cursor) return;
      const { u, v } = cursor;
      const key = KEYS.find(
        (k) => u >= k.u && u < k.u + k.w && v >= k.v && v < k.v + 1,
      );
      if (!key) return;
      tapped.add(key.id);
      setTimeout(() => (tapped.delete(key.id), wake()), 160);
    };
    const greeting = [..."hello"].flatMap((letter, i) => [
      setTimeout(() => (held.add(letter), wake()), 300 + i * 260),
      setTimeout(() => (held.delete(letter), wake()), 440 + i * 260),
    ]);

    const onDown = (event: KeyboardEvent) => {
      held.add(event.key.toLowerCase());
      wake();
    };
    const onUp = (event: KeyboardEvent) => {
      // macOS sends no keyup for keys released while cmd is down
      if (event.key === "Meta") held.clear();
      held.delete(event.key.toLowerCase());
      wake();
    };
    const release = () => {
      held.clear();
      cursor = null;
      hovered = undefined;
      wake();
    };

    const root = document.documentElement;
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onTap, { passive: true });
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    window.addEventListener("blur", release);
    root.addEventListener("pointerleave", release);
    return () => {
      greeting.forEach(clearTimeout);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onTap);
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("blur", release);
      root.removeEventListener("pointerleave", release);
      cancelAnimationFrame(frame);
    };
  }, [reduce, built]);

  const port = project(9.2, -0.35, -0.2);
  const cable = `M${port.x} ${port.y}C${port.x - 30} ${port.y - 70} ${port.x + 70} ${port.y - 60} ${port.x + 60} ${port.y - 110}S${port.x + 150} ${port.y - 130} 1300 ${port.y - 95}`;

  return (
    <svg
      ref={svgRef}
      viewBox={compact ? "680 166 540 442" : "0 0 1280 720"}
      width="100%"
      height="100%"
      fill="none"
      stroke={INK}
      strokeLinejoin="round"
      strokeLinecap="round"
      className={building ? "kb-building" : undefined}
      visibility={ready || reduce ? undefined : "hidden"}
    >
      <defs>
        {[
          { id: "key-hatch", gap: 5, opacity: 0.35 },
          { id: "key-hatch-dark", gap: 3.2, opacity: 0.6 },
        ].map(({ id, gap, opacity }) => (
          <pattern
            key={id}
            id={id}
            width={gap}
            height={gap}
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(58)"
          >
            <path d={`M0 ${gap / 2}H${gap}`} stroke={INK} strokeWidth={0.8} opacity={opacity} />
          </pattern>
        ))}
      </defs>

      <g {...enter("cable", BUILD.cable)}>
        <path d={cable} pathLength={1} strokeWidth={8} />
        <path d={cable} pathLength={1} stroke={PAPER} strokeWidth={5} />
      </g>
      <g {...enter("base", 0)}>
        <Box shape={faces(-0.35, -0.35, COLS + 0.35, ROWS + 0.35, -0.5, 0)} width={2.2} />
      </g>
      <g strokeWidth={1.4}>
        {DRAW_ORDER.map((i) => (
          <g key={KEYS[i].id}>
            {building && (
              <g {...enter("switch", BUILD.switches + waveAt(KEYS[i]) * BUILD.wave)}>
                <Switch k={KEYS[i]} />
              </g>
            )}
            <g
              ref={(node) => {
                keyRefs.current[i] = node;
              }}
              {...enter("cap", BUILD.caps + waveAt(KEYS[i]) * BUILD.wave)}
            >
              <Cap k={KEYS[i]} />
            </g>
          </g>
        ))}
      </g>
      {!compact && (
        <g {...enter("cap", BUILD.exploded)}>
          <Exploded />
        </g>
      )}
      <g {...enter("fade", BUILD.notes)}>
        <Notes compact={compact} />
      </g>
    </svg>
  );
}
