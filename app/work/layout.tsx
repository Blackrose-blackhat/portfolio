import type { ReactNode } from "react";
import { SiteHeader } from "@/components/site-header";

export default function WorkLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader current="/work" />
      {children}
    </>
  );
}
