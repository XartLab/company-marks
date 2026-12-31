// SPDX-License-Identifier: MIT
// 切图：先画几个形状，再画几条线和圆，把形状切成小块，挑要的块合起来上色。
// 等于 Illustrator 的「形状生成器」，只是每一步都写成参数。
import { createRequire } from 'node:module'
const paper = createRequire(import.meta.url)('paper/dist/paper-core.js')
const scope = new paper.PaperScope()
scope.setup(new scope.Size(48, 48))
const { Path, Point, CompoundPath } = scope
const off = { insert: false }
const FAR = 500
const EPS = 0.01

// ---- 画什么 ----
export const circle = (x, y, r) => ({ kind: 'circle', x, y, r })
export const rect = (x, y, w, h, turn = 0) => ({ kind: 'rect', x, y, w, h, turn })
export const poly = (...points) => ({ kind: 'poly', points })
/** 经过两点的直线，两头无限长。 */
export const line = (x1, y1, x2, y2) => ({ kind: 'line', a: [x1, y1], b: [x2, y2] })
export const across = (y) => line(0, y, 48, y)
export const down = (x) => line(x, 0, x, 48)
/** 过一点、按角度的直线；0 是水平，90 是竖直。 */
export const ray = (x, y, angle) => {
  const t = (angle * Math.PI) / 180
  return line(x, y, x + Math.cos(t), y + Math.sin(t))
}
/** n 条过同一点、均匀转开的线。 */
export const fan = (x, y, n, from = 0) => Array.from({ length: n }, (_, i) => ray(x, y, from + (180 * i) / n))
/** n 条等距的平行线，从 l 起每条往法线方向挪 step。 */
export const repeat = (l, n, step) => {
  const [dx, dy] = [l.b[0] - l.a[0], l.b[1] - l.a[1]]
  const k = step / Math.hypot(dx, dy)
  return Array.from({ length: n }, (_, i) => line(l.a[0] - dy * k * i, l.a[1] + dx * k * i, l.b[0] - dy * k * i, l.b[1] + dx * k * i))
}
/** 给线或圆加宽度：切的时候沿着它留一道缝。 */
export const gap = (cutter, width) =>
  Array.isArray(cutter) ? cutter.map((c) => gap(c, width)) : { ...cutter, gap: width }

function build(s, grow = 0) {
  if (s.kind === 'circle') return new Path.Circle({ center: [s.x, s.y], radius: s.r + grow, ...off })
  if (s.kind === 'rect') {
    const p = new Path.Rectangle({ point: [s.x, s.y], size: [s.w, s.h], ...off })
    if (s.turn) p.rotate(s.turn, new Point(s.x + s.w / 2, s.y + s.h / 2))
    return p
  }
  if (s.kind === 'poly') return new Path({ segments: s.points, closed: true, ...off })
  throw new Error(`${s.kind} 不是封闭形状`)
}
/** 直线的一条带子：法线方向从 from 到 to。 */
function band(l, from, to) {
  const d = new Point(l.b).subtract(l.a).normalize()
  const n = new Point(-d.y, d.x)
  const at = (t, k) => new Point(l.a).add(d.multiply(t)).add(n.multiply(k))
  return new Path({ segments: [at(-FAR, from), at(FAR, from), at(FAR, to), at(-FAR, to)], closed: true, ...off })
}
const side = (c) => (c.kind === 'line' ? band(c, 0, FAR) : build(c))
function groove(c) {
  const half = c.gap / 2
  if (c.kind === 'line') return band(c, -half, half)
  if (c.kind === 'circle') return build(c, half).subtract(build(c, -half), off)
  throw new Error('只有直线和圆能留缝')
}
const area = (p) => Math.abs(p.area)
/** 不相连的部分各算一块；洞跟着外圈走。 */
function islands(p) {
  if (!(p instanceof CompoundPath)) return area(p) > EPS ? [p] : []
  const rings = p.children.filter((c) => area(c) > EPS)
  const outer = rings.filter((r) => !rings.some((o) => o !== r && area(o) > area(r) && o.contains(r.getPointAt(0)) ) || depth(r, rings) % 2 === 0)
  return outer.map((o) => {
    const holes = rings.filter((r) => r !== o && depth(r, rings) === depth(o, rings) + 1 && o.contains(r.getPointAt(0)))
    return holes.length ? new CompoundPath({ children: [o, ...holes].map((c) => c.clone(off)), fillRule: 'evenodd', ...off }) : o.clone(off)
  })
}
const depth = (r, rings) => rings.filter((o) => o !== r && area(o) > area(r) && o.contains(r.getPointAt(0))).length

/** 切：返回所有小块，从上到下、从左到右编号。 */
export function slice({ shapes, cuts = {} }) {
  const bodies = Object.values(shapes).map((s) => build(s))
  let pieces = [bodies.reduce((a, b) => a.unite(b, off))]
  const knives = [...bodies, ...Object.values(cuts).flat().map(side)]
  for (const knife of knives)
    pieces = pieces.flatMap((p) => [p.intersect(knife, off), p.subtract(knife, off)].filter((x) => area(x) > EPS))
  return pieces
    .flatMap(islands)
    .map((path) => ({ path, at: inside(path) }))
    .sort((a, b) => Math.round(a.at.y - b.at.y) || a.at.x - b.at.x)
    .map((p, i) => ({ ...p, id: i + 1, area: area(p.path) }))
}
/** 块里离边最远的一点，给编号和挑块用。 */
function inside(path) {
  const b = path.bounds
  let best = path.interiorPoint
  let far = -1
  for (let i = 1; i < 16; i++)
    for (let j = 1; j < 16; j++) {
      const p = new Point(b.x + (b.width * i) / 16, b.y + (b.height * j) / 16)
      if (!path.contains(p)) continue
      const d = p.getDistance(path.getNearestPoint(p))
      if (d > far) [best, far] = [p, d]
    }
  // 中心差不多一样深就用中心，编号摆得正；恰好压在边上的中心（直角三角形）不能用。
  const mid = b.center
  return path.contains(mid) && mid.getDistance(path.getNearestPoint(mid)) > far * 0.8 ? mid : best
}

const n2 = (d) => d.replace(/-?\d*\.\d+(e-?\d+)?/g, (v) => String(Math.round(Number(v) * 100) / 100 || 0))

/**
 * 按配方画出来。配方是 (p) => ({ shapes, cuts, parts })，p 是参数。
 * parts 里每一份（写 rest: true 就拿剩下的全部）：{ pick: [[x, y], …], in?, not?, fill, keep?: [不留缝的切线名] }；pick 用点指块，点落在哪块就拿哪块；
 * in / not 写形状名，把圈里（圈外）的块一次拿走；直线的「里」是它前进方向的右手边（横线是下面，竖线是左面）。
 * base 是垫在最底下的整片颜色，留的缝里露出来的就是它。
 */
export function draw(mark, params = {}) {
  const recipe = mark.recipe({ ...mark.params, ...params })
  const pieces = slice(recipe)
  const taken = new Map()
  // 写 rest 的那份最后拿，别的都不要的块归它。
  const order = recipe.parts.map((part, k) => ({ part, k })).sort((a, b) => Boolean(a.part.rest) - Boolean(b.part.rest))
  const parts = order.map(({ part, k }) => {
    const all = { ...recipe.shapes, ...recipe.cuts }
    const holds = (name, p) => {
      if (!all[name]) throw new Error(`${mark.name}：没有叫 ${name} 的形状`)
      return [all[name]].flat().some((c) => side(c).contains(p.at))
    }
    const free = pieces.filter((p) => !taken.has(p.id))
    const chosen = new Set(
      part.rest ? free : part.in || part.not ? free.filter((p) => [part.in ?? []].flat().every((n) => holds(n, p)) && ![part.not ?? []].flat().some((n) => holds(n, p))) : [],
    )
    for (const at of part.pick ?? []) {
      const hit = pieces.find((p) => p.path.contains(new Point(at)))
      if (!hit) throw new Error(`${mark.name}：点 ${at} 没落在任何一块上`)
      if (taken.has(hit.id)) throw new Error(`${mark.name}：第 ${hit.id} 块被两份同时拿了`)
      chosen.add(hit)
    }
    if (!chosen.size) throw new Error(`${mark.name}：第 ${k + 1} 份一块都没挑到`)
    for (const p of chosen) taken.set(p.id, k)
    let path = [...chosen].map((p) => p.path).reduce((a, b) => a.unite(b, off))
    for (const [name, cutter] of Object.entries(recipe.cuts ?? {})) {
      if (part.keep?.includes(name)) continue
      for (const c of [cutter].flat()) if (c.gap) path = path.subtract(groove(c), off)
    }
    return { ...part, k, path, d: n2(path.pathData), ids: [...chosen].map((p) => p.id) }
  })
  if (recipe.base) {
    const whole = Object.values(recipe.shapes).map((s) => build(s)).reduce((a, b) => a.unite(b, off))
    parts.push({ k: -1, fill: recipe.base, path: whole, d: n2(whole.pathData), ids: [] })
  }
  return { recipe, pieces, parts: parts.sort((a, b) => a.k - b.k) }
}

/** 一枚的 SVG。fill 写颜色，或写 colors 里的名字。 */
export function toSvg(mark, { params, size, colors = {}, title } = {}) {
  const palette = { ...mark.colors, ...colors }
  // 同色的几份合成一块，中间才没有细缝。
  const byFill = new Map()
  for (const p of draw(mark, params).parts) byFill.set(`${p.k < 0} ${p.fill}`, byFill.has(`${p.k < 0} ${p.fill}`) ? { ...p, path: byFill.get(`${p.k < 0} ${p.fill}`).path.unite(p.path, off) } : p)
  const parts = [...byFill.values()].map((p) => ({ fill: p.fill, d: n2(p.path.pathData) }))
  const box = size ? ` width="${size}" height="${size}"` : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"${box}${title ? ` role="img" aria-label="${title}"` : ' aria-hidden="true"'}>${parts
    .map((p) => `<path d="${p.d}" fill="${palette[p.fill] ?? p.fill}" fill-rule="evenodd"/>`)
    .join('')}</svg>`
}

/** 过程图：第一格是画的形状和线，第二格是切出来的块和编号，第三格是成品。AI 看第二格挑块。 */
export function steps(mark, params) {
  const { recipe, pieces } = draw({ ...mark, recipe: (p) => ({ ...mark.recipe(p), base: undefined, parts: [] }) }, params)
  const disc = Object.values(recipe.shapes).map((s) => build(s)).reduce((a, b) => a.unite(b, off))
  const outline = (s, color, width) =>
    s.kind === 'line'
      ? (() => { const d = new Point(s.b).subtract(s.a).normalize(80); const [a, b] = [new Point(s.a).subtract(d), new Point(s.a).add(d)]; return `<path d="M${a.x} ${a.y}L${b.x} ${b.y}" stroke="${color}" stroke-width="${width}"/>` })()
      : `<path d="${n2(build(s).pathData)}" fill="none" stroke="${color}" stroke-width="${width}"/>`
  const lines = Object.values(recipe.cuts ?? {}).flat().map((c) => outline(c, '#e5484d', 0.35)).join('')
  const shapes = Object.values(recipe.shapes).map((s) => outline(s, '#8b8d98', 0.35)).join('')
  const cells = pieces.map((p, i) => `<path d="${n2(p.path.pathData)}" fill="hsl(${(i * 137) % 360} 60% 82%)" stroke="#fff" stroke-width=".3" fill-rule="evenodd"/>`).join('')
  const ids = pieces.map((p) => `<text x="${p.at.x}" y="${p.at.y + 0.8}" font-size="2.3" text-anchor="middle" font-family="Arial" fill="#1c2024">${p.id}</text>`).join('')
  return { drawing: `<path d="${n2(disc.pathData)}" fill="#f0f0f3"/>${shapes}${lines}`, cells: cells + ids, pieces }
}
