"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IdCard, Route, Tag, type LucideIcon } from "lucide-react";

export const TABS: { href: string; label: string; Icon: LucideIcon }[] = [
  { href: "/", label: "Deals", Icon: Tag },
  { href: "/trip", label: "Trip", Icon: Route },
  { href: "/clubs", label: "My clubs", Icon: IdCard },
];

export function isActive(href: string, pathname: string): boolean {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

/** Floating frosted-glass tab bar (phones only). */
export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-app px-3 pb-[max(12px,env(safe-area-inset-bottom))] md:hidden"
    >
      <ul className="glass-strong grid h-nav grid-cols-3 rounded-full p-1.5 shadow-glass ring-1 ring-black/5">
        {TABS.map(({ href, label, Icon }) => {
          const active = isActive(href, pathname);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex h-full flex-col items-center justify-center gap-0.5 rounded-full text-xs transition-colors duration-150 ${
                  active ? "bg-ink font-semibold text-white" : "font-medium text-ink hover:bg-black/5"
                }`}
              >
                <Icon aria-hidden="true" className="h-5 w-5" strokeWidth={active ? 2.25 : 1.75} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
