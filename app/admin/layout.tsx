import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { StaffShell } from "@/components/StaffShell";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    redirect("/login");
  }

  const waiting = await prisma.update.count({ where: { status: "pending" } });

  return (
    <StaffShell user={user} waiting={waiting}>
      {children}
    </StaffShell>
  );
}
