"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/bulletin", label: "All notices" },
];

export function PublicHeader() {
  const pathname = usePathname();
  return (
    <header className="border-b border-line bg-paper">
      <div className="mx-auto flex min-h-18 max-w-6xl flex-wrap items-center justify-between gap-x-3 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-3 py-3">
          <Image src="/logo.png" alt="" width={312} height={258} className="h-9 w-auto sm:h-11" priority />
          <span className="leading-tight">
            <span className="block text-lg font-bold text-ink">Lira District</span>
            <span className="block text-sm text-muted max-sm:hidden">Local Government</span>
          </span>
        </Link>
        <nav aria-label="Main" className="flex items-center gap-4 sm:gap-7">
          {NAV.map((n) => {
            const active = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "py-3 font-semibold underline-offset-8 hover:text-blue",
                  active ? "text-ink underline decoration-blue decoration-3" : "text-muted",
                  n.href === "/" && "max-sm:hidden"
                )}
              >
                {n.label}
              </Link>
            );
          })}
          <Link href="/login" className="py-3 font-semibold text-muted hover:text-blue">
            <span className="max-sm:hidden">Staff sign in</span>
            <span className="sm:hidden">Sign in</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
