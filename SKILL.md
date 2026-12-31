---
name: company-marks
description: 给没有可用 logo 的上市公司画原创圆徽，或给这套图加新的行业图形、动作、行业对照。用户要「给股票配图标」「加一个行业图形」「这个行业的图不像」「图标要会动」时用。不用来画某家公司自己的商标。
license: MIT
---

# 画公司标记

一枚标记 = 行业图形 + 按股票代码算出的配色和底纹。平时只画图形，配色不用管。

## 给公司出图

已有的行业直接调用 `companyMark({ code, venue, name, industry })`，不用画。图不对先看 `src/industries.mjs`：公司名里的字优先，其次行业名，靠前的先匹配。

## 加一个行业图形

1. 看 `index.html`，确认没有能用的。想清楚这个行业一眼能认的**一样东西**，不画抽象符号。
2. 读 `docs/rules.md`，在 `src/motifs-business.mjs` 或 `src/motifs-industry.mjs` 加一条：`main` 主体、`accent` 第二色，其中一个写 `motion`。
3. `npm run check -- --sheet out/sheet.html`，不合格的照报错改。
4. 在浏览器里打开样张截图，**看 16px 那一枚**：认不出、跟别的撞，就减细节、加粗，再来一轮。至少看两轮。
5. 在 `src/industries.mjs` 把行业指到它。
6. `npm run build`，连同 `svg/`、`index.html` 一起提交，`CHANGELOG.md` 写一条。

一次加很多时，按文件分给几个代理同时画，一个文件只归一个代理；画完由一个人混在一起看一遍剪影有没有撞。

## 不做

- 不描、不仿真实公司的商标，也不把真 logo 放进这个仓库。
- 不手改 `svg/` 和 `index.html`。
