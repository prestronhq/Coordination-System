import { requireOfficerPage } from "@/lib/guards";
import { StaffShell } from "@/components/StaffShell";

export default async function OfficerLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ sector: string }>;
}) {
  const { sector } = await params;
  const user = await requireOfficerPage(sector);

  return <StaffShell user={user}>{children}</StaffShell>;
}
