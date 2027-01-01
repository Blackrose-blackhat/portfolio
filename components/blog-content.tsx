"use client";

import { Fragment } from "react";
import dynamic from "next/dynamic";
import { Mermaid } from "@/components/mermaid";

const DeadlineDemo = dynamic(() =>
  import("@/components/deadline-demo").then((m) => m.DeadlineDemo),
);

const PuxDemo = dynamic(() =>
  import("@/components/pux-demo").then((m) => m.PuxDemo),
);

// A post places a demo with an empty ```deadline-demo or ```pux-demo block
const DEMO =
  /<pre><code class="language-(deadline|pux)-demo">\s*<\/code><\/pre>/;

export function BlogContent({ html }: { html: string }) {
  const parts = html.split(
    /<pre><code class="language-mermaid">([\s\S]*?)<\/code><\/pre>/g,
  );

  return (
    <article className="blog-content">
      {parts.map((part, i) => {
        if (i % 2 === 1) {
          const decoded = part
            .replace(/&amp;/g, "&")
            .replace(/&lt;/g, "<")
            .replace(/&gt;/g, ">")
            .replace(/&quot;/g, '"')
            .replace(/&#39;/g, "'");
          return <Mermaid key={i} chart={decoded} />;
        }
        return part.split(DEMO).map((chunk, j) => (
          <Fragment key={`${i}-${j}`}>
            {j % 2 === 0 ? (
              <div dangerouslySetInnerHTML={{ __html: chunk }} />
            ) : chunk === "pux" ? (
              <PuxDemo />
            ) : (
              <DeadlineDemo />
            )}
          </Fragment>
        ));
      })}
    </article>
  );
}
