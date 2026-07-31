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
