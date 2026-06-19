// Local S3-compatible server (s3rver) for dev. Path-style, signature-lax.
// Run: node --env-file=.env.local scripts/dev-s3.mjs
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { mkdirSync } from "node:fs";
import S3rver from "s3rver";

const here = dirname(fileURLToPath(import.meta.url));
const dataDir = join(here, "..", ".s3rver");
mkdirSync(dataDir, { recursive: true });

const bucket = process.env.S3_BUCKET ?? "mehmetvefa-media";
const port = Number(new URL(process.env.S3_ENDPOINT ?? "http://localhost:4568").port || 4568);

const server = new S3rver({
  address: "localhost",
  port,
  directory: dataDir,
  silent: false,
  vhostBuckets: false, // path-style (matches S3_FORCE_PATH_STYLE=true)
  allowMismatchedSignatures: true, // it's a mock; don't enforce SigV4
  configureBuckets: [{ name: bucket }],
});

server
  .run()
  .then(() => {
    console.log(`s3rver on http://localhost:${port}  (bucket: ${bucket}, dir: ${dataDir})`);
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
