import { OrbConfig } from "@/types/room";

export const STAGE_Z = -0.5;
export const CAMERA_FOV = 35;
export const CAMERA_ELEVATION_DEG = 5;
export const CAMERA_ELEVATION = (CAMERA_ELEVATION_DEG * Math.PI) / 180;
export const FLOOR_FROM_BOTTOM = 0.12;
export const CHARACTER_SCALE = 0.85;

// Gift box
export const BOX_SIZE = 0.9;
export const BOX_HEIGHT = 0.62;
export const LID_HEIGHT = 0.14;
export const WALL_THICKNESS = 0.025;
export const WALL_OPEN = 1.4;

// Wiggle
export const WIGGLE_PERIOD = 2.0;
export const WIGGLE_FIRST = 0.4;
export const WIGGLE_LENGTH = 0.75;

// Pop timeline (seconds after click)
export const T_RELEASE = 0.18;
export const T_APPEAR = 0.3;
export const APPEAR_SECONDS = 0.8;
export const T_RAISE_START = 1.3;
export const RAISE_SECONDS = 0.5;
export const WAVE_HZ = 1.6;
export const WAVE_CYCLES = 6;
export const LOWER_SECONDS = 0.7;
export const T_RAISE_END = T_RAISE_START + RAISE_SECONDS;
export const T_WAVE_END = T_RAISE_END + WAVE_CYCLES / WAVE_HZ;
export const T_LOWER_END = T_WAVE_END + LOWER_SECONDS;

// Physics & confetti
export const LID_VX = 1.8;
export const LID_VY = 4.2;
export const LID_VZ = 0.9;
export const GRAVITY = 9.8;
export const CONFETTI_COUNT = 80;
export const CONFETTI_LIFE = 1;
export const CONFETTI_COLORS = [
  0x2563eb, 0x22d3ee, 0xf59e0b, 0xf472b6, 0x34d399, 0xa78bfa,
];

// Orbs
export const ORB_DROP = 0.34;
export const ORB_SPEED = 0.7;
export const ORB_SIZE = 0.07;
export const ORB_FLY_SECONDS = 1.1;
export const ZOOM_RATE = 4.5;
export const ZOOM_FILL = 1.3;
export const ZOOM_AREA = 1.3;
export const FOCUS_LOCK = 1;

export const ORB_FROM: [number, number][] = [
  [-0.9, 0],
  [0, 0.7],
  [0.9, 0],
  [0, -0.8],
];

export const ORBS: OrbConfig[] = [
  { color: 0xef4444, label: "Experience", dot: "#ef4444" },
  { color: 0xfacc15, label: "Profile", dot: "#facc15" },
  { color: 0x3b82f6, label: "Contact", dot: "#3b82f6" },
  { color: 0x22c55e, label: "Apps", dot: "#22c55e" },
];