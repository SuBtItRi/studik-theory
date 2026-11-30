import { readdir, readFile } from "node:fs/promises";
import pg from "pg";

const url = process.env.DATABASE_URL?.trim() ?? "";
if (!url) {
  console.log("No DATABASE_URL — skip migrate (PGlite applies locally).");
  process.exit(0);
}

const client = new pg.Client({ connectionString: url });
await client.connect();
await client.query(`
  CREATE TABLE IF NOT EXISTS _migrations (
    name TEXT PRIMARY KEY,
    applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`);
const applied = new Set(
  (await client.query("SELECT name FROM _migrations")).rows.map((r) => r.name),
);
const files = (await readdir("migrations"))
  .filter((f) => f.endsWith(".sql"))
  .sort();
for (const file of files) {
  if (applied.has(file)) continue;
  const sql = await readFile(`migrations/${file}`, "utf8");
  await client.query("BEGIN");
  try {
    await client.query(sql);
    await client.query("INSERT INTO _migrations(name) VALUES ($1)", [file]);
    await client.query("COMMIT");
    console.log("applied", file);
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  }
}
await client.end();
