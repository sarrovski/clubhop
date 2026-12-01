"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IdCard, Route, Tag, type LucideIcon } from "lucide-react";

const TABS: { href: string; label: string; Icon: LucideIcon }[] = [
  { href: "/", label: "Deals", Icon: Tag },
  { href: "/trip", label: "Trip", Icon: Route },
  { href: "/clubs", label: "My clubs", Icon: IdCard },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-app border-t border-line bg-white pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="grid h-nav grid-cols-3">
        {TABS.map(({ href, label, Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex h-full flex-col items-center justify-center gap-1 text-xs transition-colors duration-150 ${
                  active ? "font-semibold text-ink" : "font-medium text-muted hover:text-ink"
                }`}
              >
                <Icon aria-hidden="true" className="h-6 w-6" strokeWidth={active ? 2.25 : 1.75} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
