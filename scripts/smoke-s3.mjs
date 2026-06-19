// Proves the provider-agnostic upload -> public-URL flow against the S3_* target.
// Requires the S3 server running (pnpm s3:dev). Run: node --env-file=.env.local scripts/smoke-s3.mjs
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const bucket = process.env.S3_BUCKET;
const publicBase = (process.env.S3_PUBLIC_BASE_URL ?? "").replace(/\/$/, "");

const s3 = new S3Client({
  region: process.env.S3_REGION ?? "us-east-1",
  endpoint: process.env.S3_ENDPOINT,
  forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true",
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
  },
});

// 1x1 transparent PNG
const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
);
const key = "images/smoke-test.png";

const put = await s3.send(
  new PutObjectCommand({ Bucket: bucket, Key: key, Body: png, ContentType: "image/png" }),
);
console.log("PutObject:", put.$metadata.httpStatusCode);

const url = `${publicBase}/${key}`;
const res = await fetch(url);
const ct = res.headers.get("content-type");
console.log(`GET ${url} -> ${res.status} (${ct})`);

const bytes = Buffer.from(await res.arrayBuffer());
const ok = res.status === 200 && bytes.length === png.length;
console.log(ok ? "\nS3 upload -> public URL flow: PASS" : "\nS3 flow: FAIL");
process.exitCode = ok ? 0 : 1;
