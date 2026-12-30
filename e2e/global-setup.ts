import { execSync } from "node:child_process";
import { testDatabaseUrl } from "./test-db";

/** Empties the local test database and loads the demo data, so every run starts the same. */
export default async function globalSetup() {
  const url = testDatabaseUrl();
  const env = { ...process.env, DATABASE_URL: url };
  console.log(`Resetting the test database on ${new URL(url).host}`);
  execSync("npx prisma db push --force-reset --skip-generate", { env, stdio: "inherit" });
  execSync("npx tsx prisma/seed.ts", { env, stdio: "inherit" });
}
