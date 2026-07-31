import type { LocalProject } from "./local-projects";
import type { StickerSettings } from "./image-utils";

export const makeGuides = (count: number) => Array.from({ length: count + 1 }, (_, index) => index / count);

export const defaultSettings: StickerSettings = { offsetX: 0, offsetY: 0, zoom: 1, removeBackground: true, tolerance: 22, outline: true, outlineSize: 7, padding: 20, eraserPaths: [] };

export const newSettings = (): StickerSettings => ({ ...defaultSettings, eraserPaths: [] });

export function createProject(blob: Blob, name: string, id: string, columns = 4, rows = 4): LocalProject {
  return {
    id, name, imageBlob: blob, updatedAt: Date.now(),
    columns, rows,
    xGuides: makeGuides(columns), yGuides: makeGuides(rows),
    selected: 0,
    settings: Array.from({ length: columns * rows }, newSettings),
    outputWidth: 240, outputHeight: 240,
  };
}
