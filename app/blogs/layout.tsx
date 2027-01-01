import type { ReactNode } from "react";
import { SiteHeader } from "@/components/site-header";

export default function BlogsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader current="/blogs" />
      {children}
    </>
  );
}
