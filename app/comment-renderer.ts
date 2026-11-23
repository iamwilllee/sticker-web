import type { Character, Design } from "./comment-library";

export function wrapText(context: CanvasRenderingContext2D, text: string, width: number) {
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (const letter of Array.from(paragraph)) {
      if (line && context.measureText(line + letter).width > width) { lines.push(line); line = letter; }
      else line += letter;
    }
    lines.push(line);
  }
  return lines;
}
export async function renderComment(canvas: HTMLCanvasElement, design: Design, characters: Character[]) {
  if (!design.text.trim()) throw new Error("请先填写配字");
  canvas.width = canvas.height = 480;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("当前浏览器无法绘制图片");
  context.fillStyle = design.background; context.fillRect(0, 0, 480, 480);
  const withCharacter = design.mode === "character";
  if (withCharacter) {
    const asset = characters.find(item => item.id === design.characterId)?.images.find(item => item.id === design.imageId);
    if (!asset) throw new Error("请选择角色和表情图");
    const url = URL.createObjectURL(asset.blob);
    try {
      const image = new Image();
      await new Promise<void>((resolve, reject) => { image.onload = () => resolve(); image.onerror = () => reject(new Error("角色图片读取失败")); image.src = url; });
      const scale = Math.min(400 / image.naturalWidth, 275 / image.naturalHeight);
      const width = image.naturalWidth * scale, height = image.naturalHeight * scale;
      context.drawImage(image, (480 - width) / 2, 190 + (275 - height) / 2, width, height);
    } finally { URL.revokeObjectURL(url); }
  }
  if (design.style === "便签") { context.fillStyle = "#ffffff99"; context.fillRect(24, 24, 432, withCharacter ? 160 : 432); }
  if (design.style === "气泡") { context.fillStyle = "#ffffff"; context.beginPath(); context.roundRect(24, 24, 432, withCharacter ? 160 : 432, 38); context.fill(); context.strokeStyle = design.color; context.lineWidth = 4; context.stroke(); }
  const availableHeight = withCharacter ? 140 : 390;
  let fontSize = design.fontSize;
  let lines: string[] = [];
  do {
    context.font = `900 ${fontSize}px "PingFang SC", "Microsoft YaHei", sans-serif`;
    lines = wrapText(context, design.text, 400);
    if (lines.length * fontSize * 1.2 <= availableHeight) break;
    fontSize -= 1;
  } while (fontSize > 8);
  context.fillStyle = design.color; context.textAlign = "center"; context.textBaseline = "middle";
  const centerY = withCharacter ? 102 : 240;
  const startY = centerY - (lines.length - 1) * fontSize * 1.2 / 2;
  lines.forEach((line, index) => context.fillText(line, 240, startY + index * fontSize * 1.2));
}
