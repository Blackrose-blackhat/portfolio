import Link from "next/link";

const links = [
  { label: "Me", href: "/" },
  { label: "Work", href: "/work" },
  { label: "Blogs", href: "/blogs" },
];

export function SiteHeader({ current }: { current?: string }) {
  return (
    <header className="px-5 sm:px-10 lg:px-[clamp(48px,5.9vw,112px)] pt-8 text-sm sm:text-base">
      <div className="flex items-center justify-between gap-6 pb-4 border-b border-border">
        <Link href="/">Mushraf Parwej</Link>
        <nav aria-label="Primary" className="flex gap-5 sm:gap-10">
          {links.map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              className={`pb-1 border-b-2 hover:border-foreground ${
                current === href ? "border-foreground" : "border-transparent"
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
