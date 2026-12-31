---
name: cut
description: 用几条线和圆把形状切成块，挑块合并上色，得到参数化的 SVG 标志、徽章或图标。等于 Illustrator 的形状生成器，每一步都是参数。用户要「画几条线切出一个 logo」「几何感的标志」「参数化作图」时用。不用来描现成的商标。
license: MIT
---

# 切图

1. **画**：在 `marks/index.mjs` 加一份配方。`shapes` 是要切的底，`cuts` 是切它的线和圆，坐标在 48×48 里。能用参数表示的尺寸写进 `params`。
2. **切**：`node cli.mjs steps <名字> out/x.png`，看图。左边是线，中间是切好的块和编号，右边是成品。
3. **挑**：在 `parts` 里写每种颜色拿哪些块。`in` / `not` 写形状名，最稳，改参数也不会错；零散的块用 `pick` 写一个落在块里的点；`rest: true` 拿剩下的。
4. **看小图**：`node cli.mjs sheet out/sheet.png`，16px 认不出就减线，别加线。
5. **收**：`node cli.mjs build`，再 `node --test`。

线：`across(y)` 横，`down(x)` 竖，`ray(x, y, 角度)`，`line(两点)`，`fan` 一圈，`repeat` 平行。形状：`circle` `rect` `poly`。
`gap(线, 宽)` 沿线留缝，露出 `base` 的颜色；某一份不要缝，写 `keep: ['线名']`。

画得好的几条：线尽量少，三到六条就够；让线一直切到底边，别只在中间画个小图；缝不窄于 2.5；全部原创，不描别家的商标。
