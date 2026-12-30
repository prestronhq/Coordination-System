import { requireAdminPage } from "@/lib/guards";
import { prisma } from "@/lib/prisma";
import { StaffShell } from "@/components/StaffShell";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAdminPage();

  const waiting = await prisma.update.count({ where: { status: "pending" } });

  return (
    <StaffShell user={user} waiting={waiting}>
      {children}
    </StaffShell>
  );
}
