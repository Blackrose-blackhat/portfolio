"use client";

import { useEffect, useId, useRef } from "react";
import mermaid from "mermaid";

mermaid.initialize({
  startOnLoad: false,
  theme: "base",
  themeVariables: {
    fontFamily: "inherit",
    primaryColor: "#faf6ee",
    primaryTextColor: "#1f1b16",
    primaryBorderColor: "#4b433a",
    lineColor: "#4b433a",
    secondaryColor: "#efdfbf",
    tertiaryColor: "#e4dccf",
    background: "#f1ebe1",
    edgeLabelBackground: "#f1ebe1",
  },
});

export function Mermaid({ chart }: { chart: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const id = `mermaid-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  useEffect(() => {
    if (ref.current) {
      ref.current.innerHTML = "";
      mermaid
        .render(id, chart)
        .then(({ svg }) => {
          if (ref.current) {
            ref.current.innerHTML = svg;
          }
        })
        .catch(console.error);
    }
  }, [chart, id]);

  return <div ref={ref} className="my-8 overflow-x-auto" />;
}
