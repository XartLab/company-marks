#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// node cli.mjs steps <名字|all> [out.png]   过程图：线 / 编号的块 / 成品
// node cli.mjs sheet [out.png]              全部成品，和现在的图并排
// node cli.mjs build                        写 svg/*.svg
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { Resvg } from '@resvg/resvg-js'
import { steps, toSvg } from './cut.mjs'
import marks from './marks/index.mjs'

const [cmd, ...args] = process.argv.slice(2)
const png = (svg, file, width) => {
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, new Resvg(svg, { fitTo: { mode: 'width', value: width }, font: { loadSystemFonts: true } }).render().asPng())
  console.log(file)
}
const put = (inner, x, y, size) => `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 48 48">${inner}</svg>`
const body = (svg) => svg.replace(/^<svg[^>]*>|<\/svg>$/g, '')
const text = (t, x, y, size = 3.4, color = '#60646c') =>
  `<text x="${x}" y="${y}" font-size="${size}" font-family="Microsoft YaHei, Noto Sans SC, Noto Sans CJK SC" fill="${color}">${t}</text>`
const page = (w, h, inner) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><path d="M0 0H${w}V${h}H0Z" fill="#fff"/>${inner}</svg>`

if (cmd === 'steps') {
  const picked = args[0] === 'all' ? marks : marks.filter((m) => m.name === args[0])
  if (!picked.length) throw new Error(`没有 ${args[0]}；有：${marks.map((m) => m.name).join(' ')}`)
  const rows = picked.map((m, i) => {
    const y = 8 + i * 56
    const s = steps(m)
    let done = ''
    try {
      done = body(toSvg(m))
    } catch (error) {
      done = text(error.message.slice(0, 26), 1, 24, 2.6, '#e5484d')
      console.error(error.message)
      process.exitCode = 1
    }
    return text(m.zh, 3, y + 26, 4.5, '#1c2024') + put(s.drawing, 18, y, 48) + put(s.cells, 74, y, 48) + put(done, 130, y, 48)
  })
  const heads = text('画线', 38, 5) + text('切成块', 92, 5) + text('挑块上色', 146, 5)
  png(page(182, 8 + picked.length * 56, heads + rows.join('')), args[1] ?? 'out/steps.png', 1300)
} else if (cmd === 'build') {
  mkdirSync('svg', { recursive: true })
  for (const m of marks) writeFileSync(`svg/${m.name}.svg`, toSvg(m, { title: m.zh }) + '\n')
  console.log(`${marks.length} 枚`)
} else if (cmd === 'sheet') {
  const { companyMark } = await import('../src/index.mjs')
  const cols = marks.map((m, i) => {
    const x = 22 + i * 54
    const old = body(companyMark({ code: `60${i}519`, venue: 'XSHG', motif: m.was }))
    const cut = body(toSvg(m))
    const small = (art, y) => put(art, x + 4, y, 10) + put(art, x + 20, y + 2, 6) + put(art, x + 32, y + 3, 4)
    return (
      text(m.zh, x + 18, 6, 4.5, '#1c2024') +
      put(old.replaceAll('ktc', `k${i}`), x, 10, 46) +
      small(old.replaceAll('ktc', `s${i}`), 59) +
      put(cut, x, 80, 46) +
      small(cut, 129)
    )
  })
  png(page(22 + marks.length * 54, 144, text('现在的', 3, 34, 4.5) + text('新切的', 3, 104, 4.5) + cols.join('')), args[0] ?? 'out/sheet.png', 1700)
} else {
  console.log('cut steps <名字|all> [out.png] | sheet [out.png] | build')
  process.exitCode = 1
}
