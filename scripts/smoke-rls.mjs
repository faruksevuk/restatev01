// Proves the RLS policies via SET ROLE app_anon (the app runs as the owner,
// which bypasses RLS; this exercises what an unprivileged role actually sees).
// Run: node --env-file=.env.local scripts/smoke-rls.mjs
import pg from "pg";

const connectionString =
  process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
const client = new pg.Client({
  connectionString,
  ssl: { rejectUnauthorized: false },
});

let failures = 0;
const check = (name, ok) => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}`);
  if (!ok) failures++;
};

async function asAnon(fn) {
  await client.query("begin");
  await client.query("set local role app_anon");
  try {
    return await fn();
  } finally {
    await client.query("rollback");
  }
}

try {
  await client.connect();

  // Seed one published + one draft listing as the owner.
  const pub = await client.query("insert into listings(status) values('published') returning id");
  const draft = await client.query("insert into listings(status) values('draft') returning id");
  const pubId = pub.rows[0].id;
  const draftId = draft.rows[0].id;

  const visible = await asAnon(() =>
    client.query("select id, status from listings").then((r) => r.rows),
  );
  check("anon sees the published listing", visible.some((r) => r.id === pubId));
  check("anon does NOT see the draft listing", !visible.some((r) => r.id === draftId));

  const insertOk = await asAnon(async () => {
    try {
      await client.query("insert into leads(name, source) values('rls-smoke','form')");
      return true;
    } catch {
      return false;
    }
  });
  check("anon CAN insert a lead", insertOk);

  const cannotRead = await asAnon(async () => {
    try {
      const r = await client.query("select count(*)::int as n from leads");
      return r.rows[0].n === 0; // RLS/grant -> no rows
    } catch {
      return true; // permission denied also counts
    }
  });
  check("anon CANNOT read leads", cannotRead);

  // cleanup
  await client.query("delete from listings where id = any($1::uuid[])", [[pubId, draftId]]);

  console.log(failures === 0 ? "\nRLS smoke: ALL PASS" : `\nRLS smoke: ${failures} FAILED`);
  process.exitCode = failures === 0 ? 0 : 1;
} catch (err) {
  console.error("\n" + (err?.message ?? err));
  process.exitCode = 1;
} finally {
  await client.end();
}
