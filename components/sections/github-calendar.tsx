"use client";

import dynamic from "next/dynamic";

// Client-only: its markup differs between server and browser, which breaks hydration of the whole page
const GitHubCalendar = dynamic(
  () => import("react-github-calendar").then((m) => m.GitHubCalendar),
  { ssr: false },
);

export function GitHubContributionGraph() {
  const theme = {
    light: ["#e3d9ca", "#f3cf8a", "#ffae21", "#c97f12", "#7a4a0c"],
  };

  const selectLastMonths = (data: any[]) => {
    return data.slice(-310);
  };

  return (
    <section id="github-activity">
      <h2 className="font-mono text-sm text-muted-foreground mb-8">
        GitHub Activity
      </h2>

      <div className="relative w-full overflow-hidden opacity-90 hover:opacity-100 transition-opacity">
        <div className="flex justify-start">
          <GitHubCalendar
            username="Blackrose-blackhat"
            blockSize={11}
            blockMargin={4}
            fontSize={12}
            theme={theme}
            colorScheme="light"
            hideColorLegend
            hideTotalCount
            transformData={selectLastMonths}
          />
        </div>
      </div>
    </section>
  );
}
