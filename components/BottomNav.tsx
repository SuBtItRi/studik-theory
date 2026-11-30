"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/course", label: "Курс" },
  { href: "/feed", label: "Лента" },
  { href: "/account", label: "Аккаунт" },
];

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="bottom-nav" aria-label="Основная навигация">
      {items.map((item) => {
        const active =
          pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            className={active ? "active" : undefined}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
