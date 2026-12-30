import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { StaffShell } from "@/components/StaffShell";

export default async function OfficerLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ sector: string }>;
}) {
  const { sector } = await params;
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }
  if (user.role !== "officer" || user.sector !== sector) {
    redirect("/login");
  }

  return <StaffShell user={user}>{children}</StaffShell>;
}
