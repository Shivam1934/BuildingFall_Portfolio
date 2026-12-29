export type FloorKind =
  | "studio"
  | "manager"
  | "meeting"
  | "open-office"
  | "break-room"
  | "server-room"
  | "collaboration"
  | "lobby";

export type OfficeFloor = {
  number: number;
  section: string;
  kind: FloorKind;
  label: string;
  y: number;
};

export const CONTENT_SECTIONS = [
  { id: "top", kind: "studio", label: "Developer studio" },
  { id: "about", kind: "manager", label: "About / meeting floor" },
  { id: "work", kind: "meeting", label: "Project room" },
  { id: "experience", kind: "collaboration", label: "Collaboration floor" },
  { id: "contact", kind: "lobby", label: "Ground-floor lobby" },
] as const;

export const FLOOR_COUNT = CONTENT_SECTIONS.length;
export const FLOOR_HEIGHT = 210;
export const WORLD_WIDTH = 1000;

export const FLOOR_CONFIG: OfficeFloor[] = CONTENT_SECTIONS.map((section, index) => ({
  number: FLOOR_COUNT - index,
  section: section.id,
  kind: section.kind,
  label: section.label,
  y: 450 + index * FLOOR_HEIGHT,
}));

export const WORLD_HEIGHT =
  FLOOR_CONFIG[FLOOR_CONFIG.length - 1].y + 260;

export const SECTION_FLOOR_MAPPING = CONTENT_SECTIONS.slice(0, -1).map((section, index) => ({
  section: section.id,
  fromFloor: FLOOR_COUNT - index,
  toFloor: FLOOR_COUNT - index - 1,
}));

export const BUILDING_SCROLL_END_TARGET = "contact";
export const CHARACTER_VIEWPORT_Y = 0.93;
export const BUILDING_PARALLAX_SPEED = 0.92;
export const ABOUT_ICON_PARALLAX_SPEED = 0.18;
