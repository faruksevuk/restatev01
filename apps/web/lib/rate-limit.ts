// Best-effort in-memory rate limiter. Per serverless instance (not global) —
// enough to blunt abuse of public endpoints. For strict distributed limits,
// swap in Upstash/Redis (noted as a scale item).
const buckets = new Map<string, number[]>();

export function rateLimited(
  key: string,
  max: number,
  windowMs: number,
): boolean {
  const now = Date.now();
  const recent = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  buckets.set(key, recent);
  // occasional cleanup to bound memory
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) {
      if (v.every((t) => now - t > windowMs)) buckets.delete(k);
    }
  }
  return recent.length > max;
}

export function clientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown"
  );
}
