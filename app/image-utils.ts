export type CropRect = { x: number; y: number; width: number; height: number };
export type EraserPath = { size: number; points: Array<{ x: number; y: number }> };

export type StickerSettings = {
  offsetX: number;
  offsetY: number;
  zoom: number;
  removeBackground: boolean;
  tolerance: number;
  outline: boolean;
  outlineSize: number;
  padding: number;
  eraserPaths: EraserPath[];
};

function removeConnectedWhite(imageData: ImageData, tolerance: number) {
  const { data, width, height } = imageData;
  const seen = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  const threshold = 255 - tolerance;
  let head = 0;
  let tail = 0;
  const add = (index: number) => {
    if (seen[index]) return;
    const p = index * 4;
    if (data[p + 3] > 0 && data[p] >= threshold && data[p + 1] >= threshold && data[p + 2] >= threshold) {
      seen[index] = 1;
      queue[tail++] = index;
    }
  };
  for (let x = 0; x < width; x += 1) { add(x); add((height - 1) * width + x); }
  for (let y = 0; y < height; y += 1) { add(y * width); add(y * width + width - 1); }
  while (head < tail) {
    const index = queue[head++];
    data[index * 4 + 3] = 0;
    const x = index % width;
    const y = Math.floor(index / width);
    if (x > 0) add(index - 1);
    if (x < width - 1) add(index + 1);
    if (y > 0) add(index - width);
    if (y < height - 1) add(index + width);
  }
}

function alphaBounds(imageData: ImageData) {
  const { data, width, height } = imageData;
  let minX = width, minY = height, maxX = -1, maxY = -1;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (data[(y * width + x) * 4 + 3] > 8) {
        minX = Math.min(minX, x); minY = Math.min(minY, y);
        maxX = Math.max(maxX, x); maxY = Math.max(maxY, y);
      }
    }
  }
  return maxX < minX ? { x: 0, y: 0, width, height } : { x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
}

export function renderSticker(image: HTMLImageElement, crop: CropRect, target: HTMLCanvasElement, outputWidth: number, outputHeight: number, settings: StickerSettings) {
  target.width = outputWidth;
  target.height = outputHeight;
  const cropCanvas = document.createElement("canvas");
  cropCanvas.width = Math.max(1, Math.round(crop.width));
  cropCanvas.height = Math.max(1, Math.round(crop.height));
  const cropContext = cropCanvas.getContext("2d", { willReadFrequently: true });
  if (!cropContext) return;
  cropContext.drawImage(image, crop.x, crop.y, crop.width, crop.height, 0, 0, cropCanvas.width, cropCanvas.height);

  let bounds = { x: 0, y: 0, width: cropCanvas.width, height: cropCanvas.height };
  if (settings.removeBackground) {
    const pixels = cropContext.getImageData(0, 0, cropCanvas.width, cropCanvas.height);
    removeConnectedWhite(pixels, settings.tolerance);
    cropContext.putImageData(pixels, 0, 0);
    bounds = alphaBounds(pixels);
  }

  const baseScale = Math.min(Math.max(1, outputWidth - settings.padding * 2) / bounds.width, Math.max(1, outputHeight - settings.padding * 2) / bounds.height);
  const scale = baseScale * settings.zoom;
  const drawWidth = bounds.width * scale;
  const drawHeight = bounds.height * scale;
  const drawX = (outputWidth - drawWidth) / 2 + settings.offsetX;
  const drawY = (outputHeight - drawHeight) / 2 + settings.offsetY;
  const subject = document.createElement("canvas");
  subject.width = outputWidth; subject.height = outputHeight;
  const subjectContext = subject.getContext("2d");
  if (!subjectContext) return;
  subjectContext.imageSmoothingEnabled = true;
  subjectContext.imageSmoothingQuality = "high";
  subjectContext.drawImage(cropCanvas, bounds.x, bounds.y, bounds.width, bounds.height, drawX, drawY, drawWidth, drawHeight);
  const context = target.getContext("2d");
  if (!context) return;
  context.clearRect(0, 0, outputWidth, outputHeight);

  if (settings.outline && settings.outlineSize > 0) {
    const mask = document.createElement("canvas"); mask.width = outputWidth; mask.height = outputHeight;
    const maskContext = mask.getContext("2d");
    if (maskContext) {
      maskContext.drawImage(subject, 0, 0);
      maskContext.globalCompositeOperation = "source-in";
      maskContext.fillStyle = "#fff";
      maskContext.fillRect(0, 0, outputWidth, outputHeight);
      const radius = settings.outlineSize;
      const step = radius > 8 ? 2 : 1;
      for (let y = -radius; y <= radius; y += step) for (let x = -radius; x <= radius; x += step) if (x * x + y * y <= radius * radius) context.drawImage(mask, x, y);
    }
  }
  context.drawImage(subject, 0, 0);

  if (settings.eraserPaths.length) {
    context.save();
    context.globalCompositeOperation = "destination-out";
    context.lineCap = "round"; context.lineJoin = "round";
    for (const path of settings.eraserPaths) {
      if (!path.points.length) continue;
      const first = path.points[0];
      context.beginPath(); context.moveTo(first.x * outputWidth, first.y * outputHeight);
      for (const point of path.points.slice(1)) context.lineTo(point.x * outputWidth, point.y * outputHeight);
      context.lineWidth = Math.max(1, path.size * Math.min(outputWidth, outputHeight));
      context.stroke();
      if (path.points.length === 1) { context.beginPath(); context.arc(first.x * outputWidth, first.y * outputHeight, context.lineWidth / 2, 0, Math.PI * 2); context.fill(); }
    }
    context.restore();
  }
}

export function canvasToBlob(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("图片导出失败")), "image/png"));
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a"); anchor.href = url; anchor.download = filename; anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Auto-detect grid layout (columns × rows) from a sticker sheet image.
 *
 * Strategy: projection-profile analysis.
 * - Downsample to ≤400px for performance.
 * - For each row/column compute the fraction of pixels that are "bright"
 *   (near-white, R/G/B all > BRIGHT_THRESHOLD).
 * - White gutter bands have a high fraction; content bands have a low fraction.
 * - Count content bands → columns (vertical projection) / rows (horizontal projection).
 * - Return a confidence score; callers should fallback to 4×4 when confidence is low.
 */
export function detectGrid(image: HTMLImageElement): { columns: number; rows: number; confidence: number } {
  const SAMPLE_SIZE = 400;       // max side length after downsampling
  const BRIGHT = 215;            // per-channel threshold for "bright/white" pixel (0-255)
  const SEP_THRESHOLD = 0.80;   // a column/row with ≥80% bright pixels is a "separator"
  const MARGIN_RATIO = 0.03;    // ignore this fraction of pixels at each edge (outer border)
  const MIN_BANDS = 2;
  const MAX_BANDS = 8;

  const sw = Math.min(image.naturalWidth, SAMPLE_SIZE);
  const sh = Math.min(image.naturalHeight, SAMPLE_SIZE);

  const canvas = document.createElement("canvas");
  canvas.width = sw; canvas.height = sh;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return { columns: 4, rows: 4, confidence: 0 };
  ctx.drawImage(image, 0, 0, sw, sh);
  const { data } = ctx.getImageData(0, 0, sw, sh);

  // Build brightness profiles
  const colProfile = new Float32Array(sw);
  for (let x = 0; x < sw; x++) {
    let bright = 0;
    for (let y = 0; y < sh; y++) {
      const i = (y * sw + x) * 4;
      if (data[i] > BRIGHT && data[i + 1] > BRIGHT && data[i + 2] > BRIGHT) bright++;
    }
    colProfile[x] = bright / sh;
  }

  const rowProfile = new Float32Array(sh);
  for (let y = 0; y < sh; y++) {
    let bright = 0;
    for (let x = 0; x < sw; x++) {
      const i = (y * sw + x) * 4;
      if (data[i] > BRIGHT && data[i + 1] > BRIGHT && data[i + 2] > BRIGHT) bright++;
    }
    rowProfile[y] = bright / sw;
  }

  function countBands(profile: Float32Array, len: number): { count: number; confidence: number } {
    const margin = Math.max(1, Math.floor(len * MARGIN_RATIO));
    let bands = 0;
    let inContent = false;
    // Count content bands (runs where fraction < SEP_THRESHOLD)
    for (let i = margin; i < len - margin; i++) {
      if (profile[i] < SEP_THRESHOLD) {
        if (!inContent) { bands++; inContent = true; }
      } else {
        inContent = false;
      }
    }
    const valid = bands >= MIN_BANDS && bands <= MAX_BANDS;
    if (!valid) return { count: 4, confidence: 0 };

    // Confidence: how cleanly the separator bands are separated from content bands
    let sepSum = 0, sepCount = 0, contentSum = 0, contentCount = 0;
    for (let i = margin; i < len - margin; i++) {
      if (profile[i] >= SEP_THRESHOLD) { sepSum += profile[i]; sepCount++; }
      else { contentSum += profile[i]; contentCount++; }
    }
    const avgSep = sepCount > 0 ? sepSum / sepCount : 1;
    const avgContent = contentCount > 0 ? contentSum / contentCount : 0;
    // separation delta 0→1; we want it to be large
    const confidence = Math.min(1, (avgSep - avgContent) * 2.5);
    return { count: bands, confidence };
  }

  const cols = countBands(colProfile, sw);
  const rows = countBands(rowProfile, sh);

  return {
    columns: cols.count,
    rows: rows.count,
    confidence: (cols.confidence + rows.confidence) / 2,
  };
}
