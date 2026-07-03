import type { TemplateId, Facade, Rect } from "./types";

export type FootprintResult = {
  footprint: Rect; // bounding box
  regions: Rect[]; // rectangles that tile the footprint (union = usable area)
  defaultFacades: Facade[];
  privateRegion: number; // region index preferred for the private (bedroom) cluster
};

function dims(area: number, ratio: number): { w: number; h: number } {
  const w = Math.sqrt(area * ratio);
  return { w, h: area / w };
}

// Build a footprint whose usable area ≈ netM2 for the chosen template.
export function buildFootprint(template: TemplateId, netM2: number): FootprintResult {
  const A = Math.max(20, netM2);

  switch (template) {
    case "square": {
      const s = Math.sqrt(A);
      return {
        footprint: { x: 0, y: 0, w: s, h: s },
        regions: [{ x: 0, y: 0, w: s, h: s }],
        defaultFacades: ["top", "left"],
        privateRegion: 0,
      };
    }
    case "rect-v": {
      const { w, h } = dims(A, 0.7);
      return {
        footprint: { x: 0, y: 0, w, h },
        regions: [{ x: 0, y: 0, w, h }],
        defaultFacades: ["top", "bottom"],
        privateRegion: 0,
      };
    }
    case "detached": {
      const s = Math.sqrt(A);
      return {
        footprint: { x: 0, y: 0, w: s, h: s },
        regions: [{ x: 0, y: 0, w: s, h: s }],
        defaultFacades: ["top", "right", "bottom", "left"],
        privateRegion: 0,
      };
    }
    case "l-shape": {
      // Bounding W×H with the top-right corner cut out. Scale the bounding box
      // up so the remaining L area ≈ netM2.
      const cutFracW = 0.42;
      const cutFracH = 0.45;
      const keep = 1 - cutFracW * cutFracH; // fraction of bounding box kept
      const { w: W, h: H } = dims(A / keep, 1.15);
      const cutH = H * cutFracH;
      const regions: Rect[] = [
        { x: 0, y: 0, w: W * (1 - cutFracW), h: cutH }, // 0: top-left arm → private
        { x: 0, y: cutH, w: W, h: H - cutH }, // 1: bottom body → social/service
      ];
      return {
        footprint: { x: 0, y: 0, w: W, h: H },
        regions,
        defaultFacades: ["top", "left", "bottom"],
        privateRegion: 0,
      };
    }
    case "rect-h":
    default: {
      const { w, h } = dims(A, 1.5);
      return {
        footprint: { x: 0, y: 0, w, h },
        regions: [{ x: 0, y: 0, w, h }],
        defaultFacades: ["top", "bottom"],
        privateRegion: 0,
      };
    }
  }
}
