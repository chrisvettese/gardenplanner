/** World-space size (px, at scale=1) of one grid cell. */
export const CELL_SIZE = 56;

export const MIN_SCALE = 0.2;
export const MAX_SCALE = 6;

/** Below this zoom level, grid cells are too small to reliably click on, so
 * clicking empty space just pans/deselects instead of adding a cell. */
export const ADD_CELL_MIN_SCALE = 0.4;

/** Pixels the viewport shifts per arrow-key press. */
export const ARROW_PAN_STEP = 64;

export const MIN_NOTE_WIDTH = 48;
// Mirrors App.css's .gp-note padding (8px top+bottom) + border (1px
// top+bottom) and line-height (1.35), so a note can never be shorter than
// what it takes to fit one line of its own text at its current font size.
const NOTE_VERTICAL_CHROME = 18;
const NOTE_LINE_HEIGHT = 1.35;

export function minNoteHeight(fontSize: number): number {
  return Math.max(32, Math.round(fontSize * NOTE_LINE_HEIGHT + NOTE_VERTICAL_CHROME));
}

export interface Viewport {
  offsetX: number;
  offsetY: number;
  scale: number;
}

export function worldToScreen(worldX: number, worldY: number, viewport: Viewport) {
  return {
    x: viewport.offsetX + worldX * viewport.scale,
    y: viewport.offsetY + worldY * viewport.scale,
  };
}

export function screenToWorld(screenX: number, screenY: number, viewport: Viewport) {
  return {
    x: (screenX - viewport.offsetX) / viewport.scale,
    y: (screenY - viewport.offsetY) / viewport.scale,
  };
}
