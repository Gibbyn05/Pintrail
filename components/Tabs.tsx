"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/Icon";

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

type NavItem = { href: string; label: string; icon: IconName; exact?: boolean; also?: string[] };
export function SideNav({ items, label }: { items: NavItem[]; label: string }) {
  const path = usePathname();
  // Den lengste adressen som passer, er aktiv. «also» lar en meny-lenke eie andre stier.
  const hits = (it: NavItem) => path === it.href || (!it.exact && path.startsWith(it.href + "/")) || (it.also ?? []).some((a) => path === a || path.startsWith(a + "/"));
  const best = items.filter(hits).sort((a, b) => b.href.length - a.href.length)[0];
  return (
    <nav aria-label={label}>
      {items.map((it) => {
        const active = it === best;
        return (
          <Link key={it.href} className="nav" href={it.href} aria-current={active ? "page" : undefined}>
            <Icon name={it.icon} />
            {it.label}
          </Link>
        );
      })}
    </nav>
  );
}
