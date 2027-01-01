"use client";

import { Fragment } from "react";
import dynamic from "next/dynamic";
import { Mermaid } from "@/components/mermaid";

const DeadlineDemo = dynamic(() =>
  import("@/components/deadline-demo").then((m) => m.DeadlineDemo),
);

// A post places the demo with an empty ```deadline-demo block
const DEMO = /<pre><code class="language-deadline-demo">\s*<\/code><\/pre>/;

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
        return part.split(DEMO).map((html, j) => (
          <Fragment key={`${i}-${j}`}>
            {j > 0 && <DeadlineDemo />}
            <div dangerouslySetInnerHTML={{ __html: html }} />
          </Fragment>
        ));
      })}
    </article>
  );
}
