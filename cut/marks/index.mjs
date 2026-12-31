// SPDX-License-Identifier: MIT
// 六枚样子：满圆当底，画几条线切开，挑块上色。坐标都在 48×48 里。
import { across, circle, down, gap, line, ray, rect } from '../cut.mjs'

const disc = circle(24, 24, 24)

export default [
  {
    name: 'ship', zh: '航运', was: 'ship',
    params: { sea: 31, mast: 25, slit: 2.6 },
    colors: { ground: '#0b3a6f', main: '#ffffff', accent: '#ff8a3d', second: '#1c5fa8' },
    recipe: ({ sea, mast, slit }) => ({
      base: 'ground',
      shapes: { disc },
      cuts: { sea: gap(across(sea), slit), mast: gap(down(mast), slit), fore: circle(mast - 12, sea, 25), aft: circle(mast + 6, sea, 20), hull: circle(24, sea - 12, 21.5) },
      parts: [
        { in: 'fore', not: ['mast', 'sea'], fill: 'main' },
        { in: ['aft', 'mast'], not: 'sea', fill: 'accent' },
        { in: ['hull', 'sea'], fill: 'main', keep: ['mast'] },
        { in: 'sea', fill: 'second', keep: ['mast'] },
      ],
    }),
  },
  {
    name: 'bolt', zh: '电力', was: 'bolt',
    params: { lean: 118, width: 14, shift: 5, waist: 8 },
    colors: { ground: '#ffc21a', main: '#1b1b1f', second: '#ff9d00' },
    recipe: ({ lean, width, shift, waist }) => {
      const [w, h] = [width / 2, waist / 2]
      return {
        base: 'ground',
        shapes: { disc },
        cuts: { a: ray(24 - w, 24 - h, lean), b: ray(24 + w - shift / 2, 24 - h, lean), c: ray(24 - w + shift / 2, 24 + h, lean), d: ray(24 + w, 24 + h, lean), low: across(24 + h), top: across(24 - h) },
        parts: [
          { in: 'b', not: ['a', 'low'], fill: 'main' },
          { in: ['d', 'top'], not: 'c', fill: 'main' },
          { not: 'd', fill: 'second' },
          { not: ['b', 'top'], fill: 'second' },
        ],
      }
    },
  },
  {
    name: 'pill', zh: '医药', was: 'pill',
    params: { r: 8.5, reach: 8.5, slit: 2.6 },
    colors: { ground: '#0b6b50', main: '#ffffff', accent: '#ffd23f', second: '#128a68' },
    recipe: ({ r, reach, slit }) => {
      const k = reach * Math.SQRT1_2
      return {
        base: 'ground',
        shapes: { disc },
        cuts: { waist: gap(ray(24, 24, 45), slit), body: [rect(24 - reach, 24 - r, reach * 2, r * 2, -45), circle(24 + k, 24 - k, r), circle(24 - k, 24 + k, r)] },
        parts: [
          { in: ['body', 'waist'], fill: 'accent' },
          { in: 'body', fill: 'main' },
          { in: 'waist', fill: 'second', keep: ['waist'] },
        ],
      }
    },
  },
  {
    name: 'chip', zh: '芯片', was: 'chip',
    params: { body: 11.5, pin: 4, step: 5.5, core: 9 },
    colors: { ground: '#171b36', main: '#7c8cff', accent: '#ffffff', second: '#4453b8' },
    recipe: ({ body, pin, step, core }) => {
      const at = [-1, 1].map((k) => 24 + k * step - pin / 2)
      return {
        base: 'ground',
        shapes: { disc },
        cuts: { v: at.map((x) => rect(x, -1, pin, 50)), h: at.map((y) => rect(-1, y, 50, pin)), body: rect(24 - body, 24 - body, body * 2, body * 2), core: rect(24 - core / 2, 24 - core / 2, core, core, 45) },
        parts: [
          { in: 'core', fill: 'accent' },
          { in: 'body', fill: 'main' },
          { in: 'v', fill: 'second' },
          { in: 'h', fill: 'second' },
        ],
      }
    },
  },
  {
    name: 'bank', zh: '银行', was: 'bank',
    params: { eave: 19, foot: 35, slit: 2.6, post: 5, step: 9 },
    colors: { ground: '#a8201a', main: '#ffffff', accent: '#ffc861' },
    recipe: ({ eave, foot, slit, post, step }) => ({
      base: 'ground',
      shapes: { disc },
      cuts: { left: line(24, 6, 3, eave), right: line(24, 6, 45, eave), eave: gap(across(eave), slit), foot: gap(across(foot), slit), posts: [-step, 0, step].map((x) => rect(24 + x - post / 2, -1, post, 50)) },
      parts: [
        { in: 'right', not: ['left', 'eave'], fill: 'accent' },
        { in: ['posts', 'eave'], not: 'foot', fill: 'main' },
        { in: 'foot', fill: 'accent' },
      ],
    }),
  },
  {
    name: 'gourd', zh: '白酒', was: 'bottle',
    params: { top: 7, belly: 12, slit: 2.6, tilt: -18 },
    colors: { ground: '#7a1420', main: '#ffe9c2', accent: '#ffa63d' },
    recipe: ({ top, belly, slit, tilt }) => ({
      base: 'ground',
      shapes: { disc },
      cuts: { body: [circle(24, 15.5, top), circle(24, 31, belly), rect(21.2, 3.5, 5.6, 9)], cap: gap(across(8.5), slit), level: gap(ray(24, 29.5, tilt), slit) },
      parts: [
        { in: 'body', not: 'cap', fill: 'accent' },
        { in: ['body', 'level'], fill: 'accent' },
        { in: 'body', fill: 'main' },
      ],
    }),
  },
]
