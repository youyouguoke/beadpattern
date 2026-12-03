# R2 封面图片批量上传清单

## 现状确认

远程 D1 已有 378 个 patterns：
- published: 358
- draft: 20
- 所有 cover_image 字段都已填写（0 条缺失）
- 所有 cover_image 指向：`https://pub-98e050954fa34ccebe6d2e8911f520a3.r2.dev/covers/{slug}.png`
- 抽查到已存在 450×450 PNG 封面（如 `acorn-cap.png`）

结论：**不是“缺少 cover_image 引用”，而是 R2 上的这些封面文件可能本身只是占位图或自动生成图，需要全部替换为高质量手工风格封面。**

---

## 图片规格要求

### 1. 尺寸与格式
| 项目 | 要求 |
|------|------|
| 尺寸 | 450 × 450 px（正方形，与现有文件一致） |
| 格式 | PNG（透明背景） |
| 色彩模式 | RGB / sRGB |
| 文件大小 | 每张 5–30 KB（像素风可较小） |
| 命名 | 必须严格使用 pattern 的 slug，如 `acorn-cap.png` |

### 2. 视觉风格
- 参考对象：Etsy / Pinterest 上 Perler beads / 拼豆成品照片风格
- 整体外观：清晰可辨的像素艺术（Pixel Art），模仿真实拼豆颗粒感
- 颜色：不超过 8–12 种颜色，符合 Perler 常见色号
- 背景：透明 PNG（如展示场景也可保留透明底，不要复杂背景）
- 光影：轻微高光 + 投影，增强“手工成品”立体感
- 不要：文字、水印、复杂渐变、真人照片、3D 渲染、AI 水印感过重的图

### 3. 内容要求
- 图像主题必须与 `slug` 和 `title` 一致
- 构图居中，主体在 450×450 内占 70%–80%
- 猫/狗/动物类：先保证 silhouette 能识别，再加细节和颜色
- 字母/数字：使用像素字体，清晰可读

---

## 上传目录与命名规则

上传到 R2 bucket `beadpatternai` 的路径：

```
covers/{slug}.png
```

例如：
```
covers/acorn-cap.png
covers/firework-burst.png
covers/dolphin-jump.png
```

上传后图片会自动通过 `https://pub-98e050954fa34ccebe6d2e8911f520a3.r2.dev/covers/{slug}.png` 访问。

---

## 图片清单（共 50 张示例，第一批）

文件路径：`/root/projects/BeadPatternAI/bead-pattern-ai-backend/scripts/r2-upload/preview-batch-50.csv`

| slug | title | 主题 | 优先级 |
|------|-------|------|--------|
| acorn-cap | Acorn Cap | acorn | 1 |
| firework-burst | Firework Burst | firework | 1 |
| dolphin-jump | Dolphin Jump | dolphin | 1 |
| heart-eyes | Heart Eyes | heart-eyes | 1 |
| penguin-waddle | Penguin Waddle | penguin | 1 |
| sleepy-cat | Sleepy Cat | cat | 1 |
| love-letter | Love Letter | letter | 1 |
| lobster-claw | Lobster Claw | lobster | 1 |
| detailed-fox | Detailed Fox | fox | 1 |
| kirby-ball | Kirby Ball | kirby | 1 |
| koala-hug | Koala Hug | koala | 1 |
| safari-lion | Safari Lion | lion | 1 |
| sleepy-panda | Sleepy Panda | panda | 1 |
| lighthouse-beam | Lighthouse Beam | lighthouse | 1 |
| peacock-plumage | Peacock Plumage | peacock | 1 |
| maple-leaf | Maple Leaf | maple-leaf | 1 |
| zebra-stripes | Zebra Stripes | zebra | 1 |
| alien-ship | Alien Ship | ufo | 1 |
| robot-friend | Robot Friend | robot | 1 |
| donkey-kong | Donkey Kong | donkey-kong | 1 |
| campfire | Campfire | campfire | 1 |
| tiger-stripes | Tiger Stripes | tiger | 1 |
| cute-owl | Cute Owl | owl | 1 |
| diamond-ring | Diamond Ring | diamond | 1 |
| cherry-blossom | Cherry Blossom | sakura | 1 |
| cinnamon-stick | Cinnamon Stick | cinnamon | 1 |
| beaver-dam | Beaver Dam | beaver | 1 |
| snowflake-crystal | Snowflake Crystal | snowflake | 1 |
| rainbow-arc | Rainbow Arc | rainbow | 1 |
| letter-a | Letter A | a | 1 |
| hot-cocoa | Hot Cocoa | cocoa | 1 |
| detailed-frog | Detailed Frog | frog | 1 |
| red-fox | Red Fox | fox | 1 |
| easter-bunny | Easter Bunny | bunny | 1 |
| sleepy-owl | Sleepy Owl | owl | 1 |
| moth-wing | Moth Wing | moth | 1 |
| star-spangled-banner | Star Spangled Banner | flag | 1 |
| football-field | Football Field | football | 1 |
| barnyard | Barnyard | barn | 1 |
| aurora-borealis | Aurora Borealis | aurora | 1 |
| polar-bear | Polar Bear | polar-bear | 1 |
| cute-skull | Cute Skull | skull | 1 |
| sunflower-farm | Sunflower Farm | sunflower | 1 |
| swan-lake | Swan Lake | swan | 1 |
| chocobo | Chocobo | chocobo | 1 |
| number-1 | Number 1 | 1 | 1 |
| tiny-hamster | Tiny Hamster | hamster | 1 |
| badger-den | Badger Den | badger | 1 |
| laughing-tears | Laughing Tears | laugh | 1 |
| simple-bear | Simple Bear | bear | 1 |

完整 378 条清单已生成在：`/root/projects/BeadPatternAI/bead-pattern-ai-backend/scripts/r2-upload/preview-all-378.csv`

---

## 你上传后我帮你做的事

1. 验证 R2 中每个 `covers/{slug}.png` 是否真实存在且可访问
2. 抽查图片尺寸、格式、主题一致性
3. 确认 D1 `cover_image` 字段与 R2 路径对齐
4. 检查图片是否命中缓存或需要 invalidation
5. 输出最终验证报告

---

## 建议分批制作顺序

1. 先做这 50 张（CSV 中第一批）作为样品
2. 我根据样品审查质量，确认风格后再批量推进剩余 328 张
3. 或者你直接按完整 378 张清单制作，完成后统一上传

请决定是按 50 张样品还是整批 378 张来做。
