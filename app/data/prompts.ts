export interface PromptTemplate {
  slug: string;
  title: string;
  description: string;
  style: string;
  grid: string;
  aiTools: string[];
  tags: string[];
  preview?: string; // relative to /public, e.g. "/prompt-previews/chibi-person.jpg"
  prompt: string;
  author?: string;
  notes?: string;
}

export const PROMPTS: PromptTemplate[] = [
  {
    slug: "chibi-person-4x4",
    title: "Q版真人表情包",
    description: "上传一张参考照片，AI 生成以你为原型的 Q 版 Chibi 风格 4×4 表情大图，每格配英文 Caption。",
    style: "Q版 / Chibi",
    grid: "4×4",
    aiTools: ["Midjourney", "DALL·E", "通义万相", "混元生图"],
    tags: ["Q版", "真人", "Chibi", "4×4", "英文文字"],
    preview: "/example-chibi.jpg",
    author: "切切贴官方",
    notes:
      "不同 AI 工具遵循度不同，Midjourney / DALL·E 效果最佳；国产工具可多跑几次挑最整齐的那张。上传参考照片后再发 Prompt 效果更好。",
    prompt: `Using the uploaded reference photograph as the only character reference, create a cohesive chibi sticker pack featuring the same person.

IDENTITY:
Faithfully preserve the person's recognizable facial features, hairstyle, hair color, skin tone, eye shape, age, and overall identity from the reference photograph. Transform the person into an adorable polished chibi character with a large head, small body, short limbs, expressive eyes, soft rounded facial features, and consistent clothing across all stickers. The same character must appear in every panel with strong identity consistency.

CANVAS AND GRID:
Create one clean vertical 4:5 canvas containing exactly 16 separate stickers arranged in a strict 4-column × 4-row grid.
- Exactly 4 columns and exactly 4 rows
- All 16 cells must have identical dimensions
- Wide, uniform white gutters between every cell
- Equal outer margins on all four sides
- One sticker centered inside each cell
- Keep every character and caption fully inside its own cell
- Leave at least 12% empty safe space around every sticker
- No element may cross into another cell

STICKER STYLE:
Cute premium illustrated chibi sticker style, clean professional line art, soft pastel colors, smooth cel shading, lively facial expressions, charming hand-drawn details, playful poses, polished commercial messaging-app sticker quality.
Each sticker must have:
- A transparent-sticker visual appearance on pure white background
- A thick, smooth, uniform white die-cut outline surrounding the character and caption together
- A very subtle light-gray outer shadow
- Large, readable caption text — one caption only per sticker
- Minimal decorative accents (hearts, stars, sparkles, motion lines, etc.)

Create 16 stickers in left-to-right, top-to-bottom order:

ROW 1:
1. "Good morning!" — happily waving, cheerful smile, tiny sun accent.
2. "Whattt?!" — extremely shocked expression, wide eyes, open mouth, hands raised.
3. "Huh?" — confused expression, tilted head, one raised eyebrow, small question mark.
4. "I'm reminding you!" — pointing forward seriously but cutely, holding a tiny reminder note.

ROW 2:
5. "So sleepy..." — yawning, rubbing one eye, wearing a cute nightcap, tiny sleep bubbles.
6. "Wow!" — amazed sparkling eyes, hands beside cheeks, stars and sparkles.
7. "Approved!" — confident happy expression, holding a large approval stamp or check mark.
8. "Nice!" — cheerful thumbs-up pose, bright proud smile.

ROW 3:
9. "Hey you!" — playfully pointing toward the viewer, mischievous friendly expression.
10. "Achoo!" — cute sneezing pose, holding a tissue, tiny motion lines.
11. "Angry!" — adorably grumpy, puffed cheeks, crossed arms, tiny comic anger symbol.
12. "Huh???" — deeply confused and overwhelmed, several question marks circling the head.

ROW 4:
13. "Good night :3" — sleeping peacefully while hugging a small pillow, moon and stars.
14. "Too cuteee!" — blushing excitedly, hands against cheeks, surrounded by tiny hearts.
15. "Am I cool yet?!" — wearing stylish sunglasses, confident pose, playful sparkle.
16. "Yummy!" — happily eating a favorite snack, delighted expression, tiny food sparkles.`,
  },

  // ─── ChatGPT × 3×3 九宫格 ───────────────────────────────────────────────
  {
    slug: "chatgpt-chibi-3x3",
    title: "Q版真人 3×3（ChatGPT 专属版）",
    description: "专为 ChatGPT (gpt-image-1) 调优的 3×3 九宫格，9 张贴纸，透明背景直出，无需手机截图切图，导入切切贴一键搞定。",
    style: "Q版 / Chibi",
    grid: "3×3",
    aiTools: ["ChatGPT (gpt-image-1)", "DALL·E"],
    tags: ["Q版", "真人", "Chibi", "3×3", "ChatGPT", "透明背景"],
    notes:
      "在 ChatGPT 里上传你的参考照片后再发这段 Prompt 效果最好。生图完成后直接保存整张大图，回到切切贴按 ⌘V 粘贴，自动识别 3×3 切片。",
    prompt: `Using the uploaded reference photograph as the only character reference, create a cohesive chibi sticker pack featuring the same person.

IDENTITY:
Faithfully preserve the person's recognizable facial features, hairstyle, hair color, skin tone, eye shape, age, and overall identity from the reference photograph. Transform them into an adorable polished chibi character with a large head, small body, short limbs, expressive eyes, and soft rounded facial features. Maintain strong identity consistency across all 9 stickers.

CANVAS AND GRID:
Create one clean canvas containing exactly 9 separate stickers arranged in a strict 3-column × 3-row grid.
- Exactly 3 columns and exactly 3 rows
- All 9 cells must have identical dimensions
- Wide, uniform white gutters between every cell
- Equal outer margins on all four sides
- One sticker centered inside each cell
- Leave at least 12% empty safe space around every sticker
- No element may cross into another cell

BACKGROUND:
Each sticker sits on a pure white cell background with a thick smooth white die-cut outline and a very subtle light-gray outer shadow.

STICKER STYLE:
Cute premium illustrated chibi sticker style, clean professional line art, soft pastel colors, smooth cel shading, lively facial expressions, polished commercial messaging-app sticker quality. Large readable caption text — one caption only per sticker. Minimal decorative accents (hearts, stars, sparkles, motion lines).

Create 9 stickers in left-to-right, top-to-bottom order:

ROW 1:
1. "Good morning!" — cheerful wave, bright smile, tiny sun accent.
2. "Whattt?!" — extreme shock, wide eyes, open mouth, both hands raised.
3. "Huh?" — confused tilted head, one raised eyebrow, small question mark.

ROW 2:
4. "So sleepy…" — yawning, rubbing one eye, tiny sleep-bubble ZZZs, cute nightcap.
5. "Wow!" — amazed sparkling eyes, both hands on cheeks, stars and sparkles.
6. "Approved!" — confident happy expression, holding a large check-mark stamp.

ROW 3:
7. "Angry!" — adorably grumpy, puffed cheeks, crossed arms, tiny comic anger symbol.
8. "Too cuteee!" — blushing excitedly, hands against cheeks, surrounded by tiny hearts.
9. "Good night :3" — sleeping peacefully hugging a small pillow, moon and stars.`,
  },

  // ─── 中文 Prompt 4×4（通义万相 / 混元）────────────────────────────────────
  {
    slug: "chibi-person-4x4-zh",
    title: "Q版真人 4×4（中文版）",
    description: "中文提示词版本，专为通义万相、混元生图、即梦等国产 AI 工具优化，生成 4×4 共 16 张微信贴纸规格大图。",
    style: "Q版 / Chibi",
    grid: "4×4",
    aiTools: ["通义万相", "混元生图", "即梦 AI", "Dreamina"],
    tags: ["Q版", "真人", "Chibi", "4×4", "中文Prompt", "通义万相", "混元"],
    notes:
      "上传你的参考照片后再发 Prompt 效果更好。国产工具对中文理解更好，建议多跑几次挑网格最整齐的那张。生成后导入切切贴，可用「去除白色背景」和「白色描边」功能精调到微信上架规格。",
    prompt: `请根据上传的参考照片，创作一套以照片中人物为原型的Q版萌系表情包大图。

【人物设定】
严格保留照片中人物的面部特征、发型、发色、肤色、眼型、年龄感和整体形象识别度。将其卡通化为可爱Q版Chibi角色：大头、小身体、短手短脚、大眼睛、圆润可爱的五官，有活泼生动的表情。所有格子中的角色形象必须高度一致、辨识度强。

【画布与网格】
在单张画布上，按4列×4行的严格网格排列，共创作16个独立贴纸，具体要求如下：
- 精确4列、精确4行，共16格
- 16个格子完全等宽等高
- 格子之间留有宽度均匀的白色间隔线
- 画布四周留有等宽白边
- 每格内只放一个居中的贴纸角色
- 贴纸四周留至少12%的空白安全区
- 任何角色、文字、装饰元素不得超出所在格子的边界

【贴纸视觉风格】
可爱精致的Q版插画风格，干净的专业线稿，柔和马卡龙配色，平滑的卡通阴影，生动丰富的面部表情，精致的手绘细节，活泼的动作姿势，商业级即时通讯贴纸品质。
每个贴纸具体要求：
- 纯白背景，角色有均匀的白色描边外轮廓
- 只配一句文字说明，字体清晰可读
- 少量点缀装饰（爱心、星星、气泡、动态线等）

按从左到右、从上到下的顺序创作以下16个贴纸：

第一行：
1. "早上好！"——开心挥手，灿烂微笑，小太阳点缀
2. "什么？！"——极度震惊，眼睛瞪大，双手张开，嘴巴大张
3. "哈？"——困惑歪头，一侧眉毛挑起，旁边小问号
4. "提醒一下！"——认真指向前方，手持小便签，表情可爱又严肃

第二行：
5. "好困啊…"——打哈欠，揉一只眼睛，戴可爱睡帽，旁边睡眠气泡
6. "哇哦！"——双眼满是星星，双手捧脸，闪闪星光装饰
7. "通过！"——自信表情，手持大勾或审批印章
8. "好耶！"——开心竖大拇指，满面笑容，元气满满

第三行：
9. "喂！你！"——调皮指向观众，坏笑表情，俏皮感十足
10. "哈哈哈哈"——捂嘴大笑，前仰后合，欢乐气泡
11. "生气！"——可爱版生气，鼓腮帮子，双臂交叉，头顶愤怒气泡
12. "搞不懂！"——满头大汗，脑袋周围飘满问号，深度困惑

第四行：
13. "晚安 :3"——抱着小枕头安静入睡，月亮星星背景
14. "太可爱啦！"——激动脸红，双手捧脸，周围漂浮小爱心
15. "我很酷！"——戴墨镜，帅气pose，闪闪发光效果
16. "好好吃！"——幸福地吃东西，满足表情，食物周围闪光`,
  },

  // ─── 猫猫表情包 4×4 ──────────────────────────────────────────────────────
  {
    slug: "pet-cat-4x4",
    title: "猫猫表情包 4×4",
    description: "把你家猫主子做成 16 张专属贴纸。可上传猫咪照片，或直接描述外貌特征（颜色、品种、眼睛等），AI 自动生成 Q 版卡通版本。",
    style: "Q版 / 卡通动物",
    grid: "4×4",
    aiTools: ["ChatGPT (gpt-image-1)", "Midjourney", "DALL·E", "通义万相"],
    tags: ["宠物", "猫猫", "动物", "4×4", "无需照片"],
    notes:
      `上传猫咪照片效果更好；没有照片也可以在 Prompt 开头的 [猫咪外貌描述] 处填入文字描述，例如：橘色虎斑猫，白色爪子，绿色眼睛 或 黑色波斯猫，扁脸，铜色眼睛。`,
    prompt: `Create a cohesive chibi-style cartoon cat sticker pack.

CAT APPEARANCE:
[Describe your cat here, e.g.: "an orange tabby cat with white paws and bright green eyes" / "a black cat with amber eyes and a fluffy tail" / "a gray Scottish Fold with folded ears and round golden eyes" / "a white and orange calico cat"]
If a reference photo is provided, faithfully preserve all visual characteristics of the cat.
Style as an adorable chibi cartoon cat: large round head, huge expressive eyes, soft rounded body, short stubby limbs. Keep the character 100% consistent across all 16 stickers.

CANVAS AND GRID:
Create one clean canvas containing exactly 16 separate stickers in a strict 4-column × 4-row grid.
- Exactly 4 columns and exactly 4 rows
- All 16 cells must have identical dimensions
- Wide, uniform white gutters between every cell
- Equal outer margins on all four sides
- One sticker centered per cell, at least 12% safe space around it
- No element crosses into another cell

STICKER STYLE:
Cute premium illustrated chibi-cat style, clean professional line art, soft pastel colors, smooth cel shading, highly expressive cat emotions, charming paw and tail gestures, polished messaging-app sticker quality.
Each sticker: pure white background, thick smooth white die-cut outline, subtle outer shadow, one short English caption in large readable text, minimal cute decorative accents.

Create 16 stickers in left-to-right, top-to-bottom order:

ROW 1:
1. "Good morning!" — stretching front paws with a happy sleepy yawn, tiny sun.
2. "Meow?" — curious tilted head, one paw raised, big curious eyes, question mark.
3. "Feed me!!" — pleading teary eyes, paw pointing urgently at an empty bowl.
4. "No." — sitting with eyes closed, one paw raised in firm refusal, unmoved face.

ROW 2:
5. "Sleepy…" — curled up tightly in a ball, eyes barely open, ZZZ sleep bubbles.
6. "THAT'S MINE." — possessive paw planted on an object, intense squinting stare.
7. "Boop!" — reaching out one curious paw toward the viewer, bright wide eyes.
8. "Happy!" — wide smile, tail curled up cheerfully, sparkling excited eyes.

ROW 3:
9. "Watching you…" — suspicious half-closed eyes peeking over a ledge, intense gaze.
10. "I want that." — fixated stare at something off-screen, tiny drool, paw reaching.
11. "Don't touch me." — turned-away with ears flat, flicking tail, maximum disdain.
12. "CHAOS MODE." — wild puffed-up fur, huge energetic eyes, chaotic running pose.

ROW 4:
13. "Caught me." — guilty sheepish expression next to something knocked over.
14. "Love you!" — slow blink, heart-shaped eyes, soft fluffy hug pose, hearts floating.
15. "Loaf mode." — perfectly loaf-shaped sitting position, blank serene zen expression.
16. "Nap time." — sleeping curled up, tiny snore bubble, crescent moon and stars.`,
  },

  // ─── 情侣 / 闺蜜 4×4（混搭版）──────────────────────────────────────────────
  {
    slug: "couple-4x4",
    title: "情侣 / 闺蜜表情包 4×4",
    description: "两人专属贴纸套装：8 格双人同框 + 各 4 格单人，可用于情侣、闺蜜、好友。上传一张或两张照片均可。",
    style: "Q版 / Chibi",
    grid: "4×4",
    aiTools: ["ChatGPT (gpt-image-1)", "Midjourney", "DALL·E"],
    tags: ["Q版", "情侣", "闺蜜", "双人", "4×4", "混搭"],
    notes:
      "上传两人的照片（分开两张，或一张合照均可）。Prompt 里将两人标为 A 和 B，可在生图工具里先上传照片再发 Prompt。情侣、闺蜜、兄弟等均适用，格式是 8 格双人 + A 单人 4 格 + B 单人 4 格。",
    prompt: `Using the uploaded reference photographs, create a cohesive chibi couple / friends sticker pack featuring two characters.

CHARACTERS:
Upload one or two reference photos containing the two people.
- Character A: [first person — preserve their facial features, hairstyle, hair color, skin tone, clothing style]
- Character B: [second person — preserve their facial features, hairstyle, hair color, skin tone, clothing style]
Transform both into adorable chibi characters with large heads, small bodies, short limbs, expressive eyes, and soft rounded features. Keep each character's identity strongly consistent across all their stickers.

CANVAS AND GRID:
Create one clean canvas containing exactly 16 separate stickers in a strict 4-column × 4-row grid.
- Exactly 4 columns and exactly 4 rows
- All 16 cells must have identical dimensions
- Wide, uniform white gutters between every cell
- Equal outer margins on all four sides
- One sticker per cell, centered, with at least 12% safe space
- No element crosses into another cell

STICKER STYLE:
Cute premium illustrated chibi style, clean line art, soft pastel colors, smooth cel shading, warm couple/friend dynamics with playful chemistry, polished messaging-app sticker quality.
Each sticker: pure white background, thick smooth white die-cut outline, subtle outer shadow, one caption per sticker in large readable text, minimal decorative accents.

DISTRIBUTION:
- 8 stickers (ROW 1 + ROW 3): BOTH A and B appear together in the same cell
- 4 stickers (ROW 2, cells 5-8): Character A solo
- 4 stickers (ROW 4, cells 13-16): Character B solo

Create 16 stickers in left-to-right, top-to-bottom order:

ROW 1 — Both A & B together (4 stickers):
1. "Good morning!" — both waving hello side by side, cheerful smiles, tiny sun.
2. "We're here!" — both striking an energetic cute pose together.
3. "Huh?!" — both with identical confused expressions, perfectly synchronized head-tilt.
4. "Let's go!" — both doing an enthusiastic fist-pump, encouraging each other.

ROW 2 — Character A solo (4 stickers):
5. [A] "I'm tired…" — A yawning, rubbing one eye, tiny sleep bubbles.
6. [A] "Approved!" — A confident thumbs-up, proud cheerful expression.
7. [A] "Whattt?!" — A shocked, wide eyes, hands raised, open mouth.
8. [A] "Yummy!" — A happily eating something, delighted sparkling expression.

ROW 3 — Both A & B together (4 stickers):
9. "So cute!" — both blushing, looking at each other with admiration, hearts floating.
10. "Nooo!" — both dramatically refusing something, hands out in unison, horrified.
11. "Let's eat!" — both holding food together, big excited grins.
12. "Angry!" — both adorably grumpy at the same thing, synchronized puffed cheeks.

ROW 4 — Character B solo (4 stickers):
13. [B] "Good night!" — B sleeping peacefully hugging a small pillow, moon and stars.
14. [B] "Happy!" — B beaming bright smile, sparkling eyes, cheerful energy.
15. [B] "So sleepy…" — B drowsy, barely keeping eyes open, ZZZ bubbles.
16. [B] "Too cute!" — B flustered and blushing, waving hand dismissively, tiny hearts.`,
  },
];

export function getPrompt(slug: string): PromptTemplate | undefined {
  return PROMPTS.find((p) => p.slug === slug);
}
