import { expect, test } from 'nsh/test'
import { brandLogo, brandShell } from '../gallery/brandArt'
import { applyPreset, PRESETS, preset } from '../gallery/themes'

test('品牌插画跟着品牌皮肤换：四套皮肤的顶栏 logo、首页贝壳各不相同，切皮肤即换图', () => {
  const before = preset()
  const logos = new Set<unknown>()
  const shells = new Set<unknown>()
  for (const p of PRESETS) {
    applyPreset(p.key)
    logos.add(brandLogo())
    shells.add(brandShell())
  }
  expect(logos.size).toBe(PRESETS.length)
  expect(shells.size).toBe(PRESETS.length)
  applyPreset('whale')
  const whale = brandShell()
  applyPreset('amber')
  expect(brandShell()).not.toBe(whale)
  applyPreset(before)
})
