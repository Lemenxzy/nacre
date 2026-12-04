#!/usr/bin/env node
// 生成首页示例在触控模式下的海报：iPhone 外框里整块屏幕的截图（应用画面与底部面板；状态栏等由外框叠），以及真手机上的紧凑预览，中英 × 浅深。
//
//   node scripts/build.mjs && npx astro preview --port 4398 &
//   node scripts/touch-specimens.mjs http://127.0.0.1:4398
//
// 输出 public/specimens/{zh,en}-{iphone,touch}-{light,dark}.webp（需要 cwebp：brew install webp）。
// 组件外观或外框改了之后重跑；运行前的海报与点「运行示例」后的画面应当一致。
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'

const base = process.argv[2] ?? 'http://127.0.0.1:4398'
const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'specimens')
const tmp = mkdtempSync(join(tmpdir(), 'nacre-specimens-'))
const LANGS = [
  { lang: 'zh', path: '/', run: '运行示例', touch: '触控', trigger: /简体中文/, sheet: '语言' },
  { lang: 'en', path: '/en/', run: 'Run example', touch: 'Touch', trigger: /简体中文/, sheet: 'Language' },
]

const browser = await chromium.launch()
try {
  for (const l of LANGS) {
    for (const scheme of ['light', 'dark']) {
      // 视口够高，外框不缩放（scale 1），按 2 倍像素截
      const page = await browser.newPage({ viewport: { width: 1600, height: 1200 }, deviceScaleFactor: 2, colorScheme: scheme })
      await page.goto(base + l.path)
      await page.getByRole('button', { name: l.run }).click()
      await page.getByRole('button', { name: l.touch, exact: true }).click()
      await page.locator('nacre-preview').scrollIntoViewIfNeeded()
      const frame = page.frameLocator('.frame-slot .iphone iframe')
      await frame.getByRole('button', { name: l.trigger }).first().click()
      await frame.getByRole('dialog', { name: l.sheet }).waitFor()
      // 状态栏、灵动岛、Home 指示条由海报外框自己叠，截图里不带，免得两层叠在一起
      await page.addStyleTag({ content: '.frame-slot .iphone-chrome { visibility: hidden; }' })
      await page.waitForTimeout(1200)
      const png = join(tmp, `${l.lang}-${scheme}.png`)
      await page.locator('nacre-preview .frame-slot .iphone-screen').screenshot({ path: png })
      execFileSync('cwebp', ['-quiet', '-q', '82', png, '-o', join(out, `${l.lang}-iphone-${scheme}.webp`)])
      console.log(`✓ ${l.lang}-iphone-${scheme}.webp`)
      // 真手机的首页预览没有硬件外框，单独按海报尺寸打开相同的运行时。
      const compact = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, colorScheme: scheme })
      await compact.goto(base + l.path + '?mode=touch')
      await compact.getByRole('button', { name: l.run }).click()
      await compact.addStyleTag({ content: '.frame-slot iframe { width: 312px; height: 250px; }' })
      const compactFrame = compact.frameLocator('.frame-slot iframe')
      await compactFrame.getByRole('button', { name: l.trigger }).first().click()
      await compactFrame.getByRole('dialog', { name: l.sheet }).waitFor()
      await compact.waitForTimeout(600)
      await compact.locator('.frame-slot iframe').screenshot({ path: png })
      execFileSync('cwebp', ['-quiet', '-q', '82', png, '-o', join(out, `${l.lang}-touch-${scheme}.webp`)])
      await compact.close()
      await page.close()
    }
  }
} finally {
  await browser.close()
  rmSync(tmp, { recursive: true, force: true })
}
