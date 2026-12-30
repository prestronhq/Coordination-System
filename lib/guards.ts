import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import type { DemoUser } from "@/lib/auth";

/** Where a signed-in person belongs. */
export function homeFor(user: DemoUser): string {
  return user.role === "admin" ? "/admin" : `/officer/${user.sector}`;
}

/**
 * Every admin page calls this itself. A layout is not enough: layouts are not
 * rendered again when someone moves between pages, so they can't be the only check.
 */
export async function requireAdminPage(): Promise<DemoUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "admin") redirect(homeFor(user));
  return user;
}

/** Officers see their own sector only. Anyone else goes back to where they belong. */
export async function requireOfficerPage(sector: string): Promise<DemoUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "officer" || user.sector !== sector) redirect(homeFor(user));
  return user;
}
