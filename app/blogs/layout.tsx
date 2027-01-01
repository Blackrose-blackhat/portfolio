import type { ReactNode } from "react";
import Link from "next/link";

const linkClass = "pb-1 border-b-2 border-transparent hover:border-foreground";

export default function BlogsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="px-5 sm:px-10 lg:px-[clamp(48px,5.9vw,112px)] pt-8 text-sm sm:text-base">
        <div className="flex items-center justify-between gap-6 pb-4 border-b border-border">
          <Link href="/">Musharaf Parwej</Link>
          <nav aria-label="Primary" className="flex gap-5 sm:gap-10">
            <Link href="/" className={linkClass}>
              Me
            </Link>
            <Link href="/#projects" className={linkClass}>
              Work
            </Link>
            <Link
              href="/blogs"
              className={`${linkClass} !border-foreground`}
            >
              Blogs
            </Link>
          </nav>
        </div>
      </header>
      {children}
    </>
  );
}
