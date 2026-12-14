"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function Tabs({ items, label }: { items: { href: string; label: string }[]; label: string }) {
  const path = usePathname();
  return (
    <nav className="tabs" aria-label={label}>
      {items.map((it) => (
        <Link key={it.href} href={it.href} aria-current={path === it.href ? "page" : undefined}>
          {it.label}
        </Link>
      ))}
    </nav>
  );
}

export function SideNav({ items, label }: { items: { href: string; label: string }[]; label: string }) {
  const path = usePathname();
  // Den lengste adressen som passer, er aktiv
  const best = items.filter((it) => path === it.href || path.startsWith(it.href + "/")).sort((a, b) => b.href.length - a.href.length)[0];
  return (
    <nav aria-label={label}>
      {items.map((it) => {
        const active = it === best;
        return (
          <Link key={it.href} className="nav" href={it.href} aria-current={active ? "page" : undefined}>
            {it.label}
          </Link>
        );
      })}
    </nav>
  );
}
