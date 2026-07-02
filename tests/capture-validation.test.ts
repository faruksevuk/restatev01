import { describe, it, expect } from "vitest";
import {
  validateCaptureVideo,
  CAPTURE_VIDEO_LIMITS,
  propertyInput,
  slugify,
} from "@emlak/schemas";

const OK_MIME = "video/mp4";
const OK_BYTES = 40 * 1024 * 1024; // 40 MB
const OK_DURATION = 90; // 1:30

describe("validateCaptureVideo — capture pre-upload checks", () => {
  it("passes a normal 90s / 40MB mp4", () => {
    const r = validateCaptureVideo({
      durationSec: OK_DURATION,
      bytes: OK_BYTES,
      mimeType: OK_MIME,
    });
    expect(r.level).toBe("ok");
    expect(r.messages).toEqual([]);
  });

  it("blocks an unsupported mime type", () => {
    const r = validateCaptureVideo({
      durationSec: OK_DURATION,
      bytes: OK_BYTES,
      mimeType: "video/x-matroska",
    });
    expect(r.level).toBe("block");
  });

  it("accepts mp4 with a codec suffix in the mime", () => {
    const r = validateCaptureVideo({
      durationSec: OK_DURATION,
      bytes: OK_BYTES,
      mimeType: 'video/mp4; codecs="avc1.42E01E"',
    });
    expect(r.level).toBe("ok");
  });

  it("blocks a file over the 500MB cap", () => {
    const r = validateCaptureVideo({
      durationSec: OK_DURATION,
      bytes: CAPTURE_VIDEO_LIMITS.maxBytes + 1,
      mimeType: OK_MIME,
    });
    expect(r.level).toBe("block");
  });

  it("blocks a video longer than 6 minutes", () => {
    const r = validateCaptureVideo({
      durationSec: CAPTURE_VIDEO_LIMITS.maxSec + 1,
      bytes: OK_BYTES,
      mimeType: OK_MIME,
    });
    expect(r.level).toBe("block");
  });

  it("warns (does not block) a very short clip", () => {
    const r = validateCaptureVideo({
      durationSec: 8,
      bytes: OK_BYTES,
      mimeType: OK_MIME,
    });
    expect(r.level).toBe("warn");
    expect(r.messages.length).toBe(1);
  });

  it("never blocks when duration is unreadable (null)", () => {
    const r = validateCaptureVideo({
      durationSec: null,
      bytes: OK_BYTES,
      mimeType: OK_MIME,
    });
    expect(r.level).toBe("ok");
  });

  it("prefers a block over a warn when both apply", () => {
    // short AND wrong mime → block wins
    const r = validateCaptureVideo({
      durationSec: 5,
      bytes: OK_BYTES,
      mimeType: "image/png",
    });
    expect(r.level).toBe("block");
  });
});

describe("quick-draft schema path", () => {
  it("parses with only a title and applies defaults", () => {
    const parsed = propertyInput.parse({ title: "Yeni çekim — 2 Tem 14:30" });
    expect(parsed.type).toBe("konut");
    expect(parsed.status).toBe("draft");
    expect(parsed.currency).toBe("TRY");
  });

  it("rejects a title under 3 chars", () => {
    expect(propertyInput.safeParse({ title: "ab" }).success).toBe(false);
  });

  it("slugifies the quick-draft title pattern", () => {
    const slug = slugify("Yeni çekim — 2 Tem 14:30");
    expect(slug).toMatch(/^[a-z0-9-]+$/);
    expect(slug.startsWith("yeni-cekim")).toBe(true);
  });
});
