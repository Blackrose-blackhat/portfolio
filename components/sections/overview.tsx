import {
  ExperienceBadge,
  Henry,
  MarkerHighlight,
  NoWrap,
} from "@/components/ui/henry";
import { KeyboardSketch } from "@/components/keyboard-sketch";
import { experiences } from "@/components/sections/experience";

const [dentistry, dueDraft, quranium] = experiences.map(
  ({ company, title, period }, i) => ({
    label: company,
    role: title,
    period,
    ...[
      { chip: "bg-nb-tag-studio", dot: "bg-nb-dot-studio" },
      { chip: "bg-nb-tag-startup", dot: "bg-nb-dot-startup" },
      { chip: "bg-nb-tag-freelance", dot: "bg-nb-dot-freelance" },
    ][i],
  }),
);

// Module-level so the hero's memoised config keeps a stable identity
const nav = [
  { label: "Me", key: "m", href: "#me", current: true },
  { label: "Work", key: "w", href: "#projects" },
  { label: "Blogs", key: "b", href: "/blogs" },
];
const avatars = [{ src: "/hero/avatar.jpg", alt: "Musharaf Parwej" }];
const sketch = { art: (ready: boolean) => <KeyboardSketch ready={ready} />, width: 1280, height: 720 };
const stamp = { src: "/hero/stamp.svg", width: 768, height: 512 };

export function Overview() {
  return (
    <Henry
      greeting="Hi, I’m Musharaf."
      label="Who am I"
      status="Now at Dentistry Automation"
      nav={nav}
      avatars={avatars}
      sketch={sketch}
      stamp={stamp}
      headline={
        <>
          I design and build <br />
          production <MarkerHighlight>tools</MarkerHighlight>
        </>
      }
      description={
        <>
          I’m Musharaf Parwej, a full-stack engineer across web3, AI and cloud.{" "}
          I’ve worked at{" "}
          <ExperienceBadge item={quranium} /> and{" "}
          <NoWrap>
            <ExperienceBadge item={dueDraft} />,
          </NoWrap>{" "}
          and currently build at{" "}
          <NoWrap>
            <ExperienceBadge item={dentistry} />.
          </NoWrap>
        </>
      }
      primaryAction={{ label: "View My Work", href: "#projects" }}
      secondaryAction={{ label: "More About Me", href: "#about" }}
    />
  );
}
