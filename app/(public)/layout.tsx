import Link from "next/link";
import { PublicHeader } from "@/components/PublicHeader";
import { ACTIVE_SECTORS } from "@/lib/sectors";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <PublicHeader />
      <main className="flex-1">{children}</main>
      <footer className="on-blue bg-blue-deep text-white/80">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[2fr_3fr]">
          <div>
            <p className="text-lg font-bold text-white">Lira District Local Government</p>
            <p className="mt-1">Every notice here is checked by the district before it is published.</p>
          </div>
          <nav aria-label="Notices by sector">
            <ul className="grid grid-cols-2 gap-x-6 sm:grid-cols-3">
              {ACTIVE_SECTORS.map((s) => (
                <li key={s.key}>
                  <Link href={`/bulletin?sector=${s.key}`} className="block py-2 hover:text-white hover:underline">
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <p className="text-sm md:col-span-2">&copy; {new Date().getFullYear()} Lira District Local Government</p>
        </div>
      </footer>
    </div>
  );
}
