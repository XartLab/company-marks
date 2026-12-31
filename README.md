# company-marks

Round badges for listed companies that have no logo you can use. The industry picks the object (88 of them: chip, bottle, turbine, pill, ship …) and the ticker picks the colours and the ground, so a company always gets the same badge and its neighbours in a list look different.

![The 88 objects](docs/sheet.png)

- **Original.** Every object is drawn for an industry. None traces or imitates a company's trademark, and no real logo is stored here.
- **Small.** Readable at 16 px. Plain JavaScript that returns an SVG string, no dependencies.
- **Alive.** Every object has one motion that suits it: wheels turn, flames grow, trucks drive.

## Use

```
npm install "github:XartLab/company-marks#v0.1.0"
```

```js
import { companyMark } from '@xartlab/company-marks'

companyMark({ code: '600519', venue: 'XSHG', name: '贵州茅台', industry: '酒、饮料和精制茶制造业' })
companyMark({ code: 'NVDA', venue: 'XNAS', industry: '半导体产品' }, { size: 40, animated: true })
companyMark({ code: 'NVDA', motif: 'chip' }, { animated: 'live' })
```

| `animated` | Result |
| --- | --- |
| left out | A still picture |
| `true` | Moves all the time, also inside `<img>` |
| `'live'` | Still as `mark.svg`, moves as `mark.svg#live` |

`industry` takes the Chinese names of the CSRC and GICS classifications; `motif` picks an object by name instead. The plain files are in `svg/`, and `index.html` shows them all.

If the same picture is also on the page without `#live`, browsers share one copy and neither moves. Use `mark.svg?live#live` for the moving one. Many badges moving at once cost main-thread time, so in a long list move one at a time or only the hovered row.

## Draw a new one

The repository is also an agent skill: `SKILL.md` has the steps, `docs/rules.md` the rules.

```
npm run check    # rules that can be measured
npm run build    # svg/ and index.html
```

## Cut a mark from lines

`cut/` is a small drawing tool: draw a few lines and circles, it cuts a shape into numbered pieces, and you pick the pieces to keep and colour. Everything is a parameter. Steps are in `cut/SKILL.md`; it is not part of the npm package.

## Licence

MIT.
