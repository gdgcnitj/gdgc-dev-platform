import "dotenv/config";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { db } from "@/lib/database";

async function main() {
  try {
    if (!process.env.DATABASE_URL)
      throw new Error("missing database configuration");
    // Use the same verified TLS/CA configuration as the application runtime.
    await migrate(db, { migrationsFolder: "./drizzle" });
    console.log("Database migrations applied.");
  } catch (error) {
    // The code names the cause, such as ECONNREFUSED, without printing the query or address.
    const cause = error instanceof Error ? (error.cause ?? error) : undefined;
    const code =
      cause && typeof cause === "object" && "code" in cause
        ? ` (${cause.code})`
        : "";
    console.error(
      `Database migration failed${code}. Check configuration, migration history, and database access before deploying.`,
    );
    process.exitCode = 1;
  } finally {
    await db.$client.end();
  }
}

void main();
