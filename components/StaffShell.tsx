"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChartNoAxesColumn, Inbox, LayoutList, LogOut, Search, SquarePen, House } from "lucide-react";
import type { DemoUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string; short: string; Icon: React.ElementType; count?: number };

/** Side navigation on a computer; a top bar and bottom tabs on a phone. */
export function StaffShell({
  user,
  waiting,
  children,
}: {
  user: DemoUser;
  waiting?: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const home = user.redirectTo;

  const items: NavItem[] =
    user.role === "admin"
      ? [
          { href: home, label: "Overview", short: "Overview", Icon: House },
          { href: "/admin/review", label: "Review queue", short: "Review", Icon: Inbox, count: waiting },
          { href: "/admin/search", label: "All updates", short: "Updates", Icon: Search },
          { href: "/admin/reports", label: "Reports", short: "Reports", Icon: ChartNoAxesColumn },
        ]
      : [
          { href: home, label: "My updates", short: "My updates", Icon: LayoutList },
          { href: `${home}/submit`, label: "Send an update", short: "Send update", Icon: SquarePen },
        ];

  const isActive = (href: string) => {
    const deeper = items.some((i) => i.href !== home && pathname.startsWith(i.href));
    return href === home ? !deeper : pathname.startsWith(href);
  };

  async function signOut() {
    await fetch("/api/auth", { method: "DELETE" });
    router.push("/login");
  }

  const brand = (
    <Link href={home} className="flex min-h-11 items-center gap-3">
      <span className="rounded bg-white p-1">
        <Image src="/logo.png" alt="" width={312} height={258} className="h-8 w-auto" priority />
      </span>
      <span className="leading-tight">
        <span className="block font-bold text-white">Lira District</span>
        <span className="block text-sm text-white/75">{user.role === "admin" ? "Administration" : user.name}</span>
      </span>
    </Link>
  );

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)]">
      <aside className="on-blue sticky top-0 hidden h-dvh flex-col bg-blue-deep p-4 text-white lg:flex">
        <div className="px-1 py-2">{brand}</div>
        <nav aria-label="Main" className="mt-8 space-y-1">
          {items.map(({ href, label, Icon, count }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? "page" : undefined}
              className={cn(
                "flex h-11 items-center gap-3 rounded px-3 font-semibold",
                isActive(href) ? "bg-white text-blue-deep" : "text-white/85 hover:bg-white/10 hover:text-white"
              )}
            >
              <Icon aria-hidden className="size-5" />
              {label}
              {!!count && (
                <span className="ml-auto rounded bg-sun px-1.5 text-sm font-bold tabular-nums text-ink">{count}</span>
              )}
            </Link>
          ))}
        </nav>
        <div className="mt-auto space-y-1 border-t border-white/20 pt-4">
          <p className="px-3 pb-1 text-sm text-white/75">Signed in as {user.name}</p>
          <button
            type="button"
            onClick={signOut}
            className="flex h-11 w-full items-center gap-3 rounded px-3 font-semibold text-white/85 hover:bg-white/10 hover:text-white"
          >
            <LogOut aria-hidden className="size-5" />
            Sign out
          </button>
        </div>
      </aside>

      <header className="on-blue flex items-center justify-between bg-blue-deep px-4 py-2.5 lg:hidden">
        {brand}
        <button type="button" onClick={signOut} className="flex h-11 items-center gap-2 font-semibold text-white">
          <LogOut aria-hidden className="size-5" />
          Sign out
        </button>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pb-28 pt-6 sm:px-8 lg:px-10 lg:pb-16 lg:pt-10">{children}</main>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-20 flex border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {items.map(({ href, short, Icon, count }) => (
          <Link
            key={href}
            href={href}
            aria-current={isActive(href) ? "page" : undefined}
            className={cn(
              "relative flex h-16 flex-1 flex-col items-center justify-center gap-1 border-t-3 text-[0.8125rem] font-semibold focus-visible:-outline-offset-3",
              isActive(href) ? "border-blue text-blue" : "border-transparent text-muted"
            )}
          >
            <span className="relative">
              <Icon aria-hidden className="size-5.5" />
              {!!count && (
                <span className="absolute -right-4 -top-1.5 rounded bg-sun px-1 text-xs font-bold tabular-nums text-ink">
                  {count}
                </span>
              )}
            </span>
            {short}
          </Link>
        ))}
      </nav>
    </div>
  );
}
