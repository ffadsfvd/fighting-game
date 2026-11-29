// Global constants for VOLTHALLA. The match runs on a fixed timestep; the world is measured in
// logical units that the camera maps onto the canvas, so the fight looks the same at any size.
export const LOGICAL = { width: 1280, height: 800 };

// Ground line and the left/right walls that keep fighters on the stage (a ring-out never happens,
// a cornered fighter instead takes the wall as pressure).
export const FLOOR_Y = 596;
export const WALL_LEFT = 90;
export const WALL_RIGHT = 1190;

// Fixed simulation step. Frame data below is written in these 60ths of a second.
export const FPS = 60;
export const STEP = 1 / FPS;

// Match rules.
export const ROUND_SECONDS = 60;
export const ROUNDS_TO_WIN = 2; // best of three
export const MAX_HEALTH = 100;
export const MAX_METER = 100;
export const MAX_GUARD = 100; // guard crush when it empties
export const EX_COST = 50;
export const SUPER_COST = 100;
export const BURST_COST = 50;

// The parry window (frames from pressing block) and the reward it grants.
export const PARRY_WINDOW = 7;
export const PARRY_METER = 22;

// Hitstop (freeze frames) scales with damage; screen shake too.
export const HITSTOP_LIGHT = 4;
export const HITSTOP_HEAVY = 9;
export const HITSTOP_SPECIAL = 13;

export const GRAVITY = 2100; // logical units / s^2

// Screen identifiers the whole game shares.
export const SCREEN = {
  TITLE: 'title',
  SELECT: 'select',
  HOWTO: 'howto',
  SETTINGS: 'settings',
  FIGHT: 'fight',
  RESULT: 'result',
};
