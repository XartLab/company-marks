import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { across, circle, down, draw, fan, gap, rect, slice, toSvg } from './cut.mjs'
import marks from './marks/index.mjs'

const disc = circle(24, 24, 24)
const total = (pieces) => pieces.reduce((sum, p) => sum + p.area, 0)

test('切完的块加起来还是原来那么大', () => {
  const whole = total(slice({ shapes: { disc } }))
  for (const mark of marks) assert.ok(Math.abs(total(draw(mark).pieces) - whole) < 0.5, mark.name)
  assert.equal(slice({ shapes: { disc }, cuts: { f: fan(24, 24, 4) } }).length, 8)
})

test('块的取点离边有距离，不会认错里外', () => {
  for (const mark of marks)
    for (const p of draw(mark).pieces)
      assert.ok(p.path.contains(p.at) && p.at.getDistance(p.path.getNearestPoint(p.at)) > 0.01, `${mark.name} ${p.id}`)
})

test('中间的洞留得住', () => {
  const [ring] = draw({ name: 't', recipe: () => ({ shapes: { disc }, cuts: { hole: circle(24, 24, 8) }, parts: [{ not: 'hole', fill: 'a' }] }) }).parts
  assert.ok(Math.abs(Math.abs(ring.path.area) - Math.PI * (24 ** 2 - 8 ** 2)) < 2)
})

test('缝有多宽就空多宽，keep 的不留', () => {
  const at = (keep) => draw({ name: 't', recipe: () => ({ shapes: { box: rect(0, 0, 48, 48) }, cuts: { v: gap(down(24), 3) }, parts: [{ rest: true, fill: 'a', keep }] }) }).parts[0].path.area
  assert.ok(Math.abs(at() - 45 * 48) < 0.01)
  assert.ok(Math.abs(at(['v']) - 48 * 48) < 0.01)
})

test('挑错了直接报', () => {
  const bad = (parts) => () => draw({ name: 't', recipe: () => ({ shapes: { disc }, cuts: { h: across(24) }, parts }) })
  assert.throws(bad([{ pick: [[0, 0]], fill: 'a' }]), /没落在任何一块上/)
  assert.throws(bad([{ in: 'h', fill: 'a' }, { pick: [[24, 40]], fill: 'b' }]), /两份同时拿了/)
  assert.throws(bad([{ in: 'x', fill: 'a' }]), /没有叫 x 的形状/)
})

test('改参数就出新图，默认图和 svg/ 里的一致', () => {
  for (const mark of marks) {
    assert.equal(toSvg(mark, { title: mark.zh }) + '\n', readFileSync(new URL(`./svg/${mark.name}.svg`, import.meta.url), 'utf8').replaceAll('\r\n', '\n'), `${mark.name}：重跑 node cli.mjs build`)
    for (const [name, value] of Object.entries(mark.params)) assert.notEqual(toSvg(mark, { params: { [name]: value * 1.1 } }), toSvg(mark), `${mark.name}.${name}`)
  }
})
