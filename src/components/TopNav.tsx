"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isActive, TABS } from "./BottomNav";

/** Glass top bar for the web layout (768px and up). */
export function TopNav() {
  const pathname = usePathname();
  return (
    <header className="glass-strong sticky top-0 z-40 hidden h-topbar border-b border-black/5 md:block">
      <div className="page-x flex h-full items-center gap-6">
        <Link href="/" className="text-xl font-bold tracking-tight text-ink">
          ClubHop
        </Link>
        <nav aria-label="Main" className="flex-1">
          <ul className="flex gap-1">
            {TABS.map(({ href, label, Icon }) => {
              const active = isActive(href, pathname);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex min-h-tap items-center gap-2 rounded-full px-4 text-base transition-colors duration-150 ${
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
        <p className="hidden text-sm text-muted lg:block">21+ · Offers from casino websites · Reno area</p>
      </div>
    </header>
  );
}
