"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff } from "lucide-react";
import { DistrictScene } from "@/components/DistrictScene";
import { SectorTile } from "@/components/SectorTile";
import { ACTIVE_SECTORS } from "@/lib/sectors";
import Image from "next/image";

const DEMO_ACCOUNTS = [
  { label: "Administrator", username: "admin", password: "admin123" },
  { label: "Electricity", username: "electricity.officer", password: "demo123" },
  { label: "Roads", username: "roads.officer", password: "demo123" },
  { label: "Water", username: "water.officer", password: "demo123" },
  { label: "Health", username: "health.officer", password: "demo123" },
  { label: "Education", username: "education.officer", password: "demo123" },
  { label: "Land", username: "land.officer", password: "demo123" },
];

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (res.ok && data.redirectTo) {
        router.push(data.redirectTo);
      } else {
        setError(data.error ?? "Sign in did not work. Please try again.");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(username: string, password: string) {
    setUsername(username);
    setPassword(password);
    setError("");
  }

  return (
    <div className="flex min-h-dvh flex-col lg:grid lg:grid-cols-2">
      <div className="flex flex-1 flex-col justify-center px-4 py-10 sm:px-10">
        <main className="mx-auto w-full max-w-sm">
          <Link href="/" className="inline-flex items-center gap-3">
            <Image src="/logo.png" alt="" width={312} height={258} className="h-12 w-auto" priority />
            <span className="leading-tight">
              <span className="block text-lg font-bold text-ink">Lira District</span>
              <span className="block text-sm text-muted">Back to public notices</span>
            </span>
          </Link>
          <h1 className="mt-9 text-[2.25rem] leading-tight">Staff sign in</h1>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                  className="pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-0 top-0 flex size-11 items-center justify-center text-muted hover:text-ink"
                >
                  {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="rounded bg-rejected-tint px-3 py-2.5 font-semibold text-rejected">
                {error}
              </p>
            )}

            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? "Signing in…" : "Sign in"}
            </Button>
          </form>

          <section className="mt-10 border-t border-line pt-5">
            <h2 className="text-base">Demo accounts</h2>
            <p className="text-sm text-muted">Pick one to fill in the form.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.username}
                  type="button"
                  aria-pressed={username === acc.username}
                  onClick={() => fillDemo(acc.username, acc.password)}
                  className="h-11 rounded border border-line-strong px-3 text-sm font-semibold text-ink hover:border-blue hover:text-blue aria-pressed:border-blue aria-pressed:bg-blue-tint"
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </section>
        </main>
      </div>
      <div aria-hidden className="relative hidden overflow-hidden bg-linear-to-b from-blue to-[#7ea4f0] lg:block">
        <ul className="relative z-10 grid max-w-md grid-cols-2 gap-x-8 gap-y-6 p-14">
          {ACTIVE_SECTORS.map((s) => (
            <li key={s.key} className="flex items-center gap-4 text-xl font-bold text-white">
              <SectorTile sector={s.key} />
              {s.name}
            </li>
          ))}
        </ul>
        <DistrictScene className="absolute inset-x-0 bottom-0 h-[62%] w-full" />
      </div>
    </div>
  );
}
