// Schematic floor-plan model. Coordinates are in METERS, origin top-left,
// x → right, y → down. Rooms are axis-aligned rectangles (schematic v1).

export type RoomType =
  | "salon"
  | "ebeveyn"
  | "yatak"
  | "cocuk"
  | "mutfak"
  | "banyo"
  | "ebeveyn_banyo"
  | "wc"
  | "antre"
  | "koridor"
  | "balkon";

export type Zone = "social" | "private" | "service";

export type Rect = { x: number; y: number; w: number; h: number };

export type Room = Rect & {
  id: string;
  type: RoomType;
  label: string; // editable display name (Turkish)
};

export type Facade = "top" | "right" | "bottom" | "left";
export type Orientation = "N" | "E" | "S" | "W";
export type TemplateId = "rect-h" | "rect-v" | "square" | "l-shape" | "detached";
export type KitchenType = "american" | "open" | "closed";

export type FloorPlanInput = {
  template: TemplateId;
  grossM2: number;
  netM2: number;
  roomType: string; // e.g. "3+1"
  bathrooms: number;
  masterBath: boolean;
  kitchen: KitchenType;
  facades: Facade[]; // exterior edges (windows); empty → template default
  orientation: Orientation;
  balconies: number;
};

export type Door = {
  x1: number;
  y1: number;
  x2: number;
  y2: number; // the opening segment (metres)
  nx: number;
  ny: number; // unit normal pointing into the room the leaf swings toward
  kind: "entry" | "interior";
};

export type FloorPlan = {
  version: 1;
  input: FloorPlanInput;
  footprint: Rect;
  regions: Rect[];
  exteriorEdges: Facade[];
  rooms: Room[];
};

export const CIRCULATION: RoomType[] = ["antre", "koridor"];
export const isCirculation = (t: RoomType) => t === "antre" || t === "koridor";

export const ROOM_LABELS: Record<RoomType, string> = {
  salon: "Salon",
  ebeveyn: "Ebeveyn Yatak Odası",
  yatak: "Yatak Odası",
  cocuk: "Çocuk Odası",
  mutfak: "Mutfak",
  banyo: "Banyo",
  ebeveyn_banyo: "Ebeveyn Banyo",
  wc: "WC",
  antre: "Antre",
  koridor: "Koridor",
  balkon: "Balkon",
};

export const ROOM_ZONE: Record<RoomType, Zone> = {
  salon: "social",
  mutfak: "service",
  ebeveyn: "private",
  yatak: "private",
  cocuk: "private",
  banyo: "service",
  ebeveyn_banyo: "private",
  wc: "service",
  antre: "service",
  koridor: "service",
  balkon: "social",
};

// Soft fill per zone — schematic, low-saturation to match the Atelier palette.
export const ZONE_FILL: Record<Zone, string> = {
  social: "#eef2ea",
  private: "#f3ede4",
  service: "#e9eff1",
};

export const TEMPLATE_LABELS: Record<TemplateId, string> = {
  "rect-h": "Dikdörtgen (yatay)",
  "rect-v": "Dikdörtgen (dikey)",
  square: "Kare",
  "l-shape": "L şekli",
  detached: "Müstakil (4 cephe)",
};
