/**
 * The tests reset their database before every run, so they only ever touch a
 * local database whose name contains "test". Anything else stops the run.
 */
export function testDatabaseUrl(): string {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) {
    throw new Error(
      "Set TEST_DATABASE_URL to a LOCAL test database, for example:\n" +
        "  TEST_DATABASE_URL=postgresql://postgres:postgres@localhost:5432/lira_test npm run test:e2e"
    );
  }
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error("TEST_DATABASE_URL is not a valid address.");
  }
  if (!["localhost", "127.0.0.1", "::1", "[::1]"].includes(parsed.hostname)) {
    throw new Error(`Refusing to run: TEST_DATABASE_URL points at "${parsed.hostname}", which is not this computer.`);
  }
  if (!/test/i.test(parsed.pathname)) {
    throw new Error('Refusing to run: the test database name must contain "test" so a real database is never reset.');
  }
  return url;
}
