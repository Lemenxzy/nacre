#!/usr/bin/env node
// 生成首页邀请卡片的首帧。先构建站点，再传入现有预览地址（需 cwebp）。
//   node scripts/touch-specimens.mjs http://127.0.0.1:4322
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { languages, language } from '../src/language.ts'
import { chromium } from '@playwright/test'

const host = new URL('/__nacre-specimen', process.argv[2] ?? 'http://127.0.0.1:4398').href
const devices = [
  // 桌面和触控版在卡片四周留 16px。iPhone 截整块屏幕，外框和状态栏由站点绘制。
  { device: 'desktop', width: 416, height: 386 },
  { device: 'touch', width: 416, height: 484 },
  { device: 'iphone', width: 402, height: 874 },
]

const browser = await chromium.launch()
try {
  for (const { device, width, height } of devices) {
    const mode = device === 'desktop' ? 'desktop' : 'touch'
    for (const scheme of ['light', 'dark']) {
      const page = await browser.newPage({
        viewport: { width, height }, deviceScaleFactor: 2, colorScheme: scheme,
        hasTouch: mode === 'touch', reducedMotion: 'reduce',
      })
      // NSH 的 host 从同源 iframe 读取参数。隔离站点布局，避免截图受外框缩放和圆角影响。
      await page.route(host, (route) => route.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><style>body{margin:0}iframe{display:block;border:0;width:100vw;height:100vh}</style><iframe></iframe>',
      }))
      await page.goto(host)
      const iframe = page.locator('iframe')
      const frame = page.frameLocator('iframe')
      for (const { lang } of languages) {
        const { t, specimen } = language(lang)
        const query = new URLSearchParams({ nacre: '1', scene: 'sample', mode, component: 'select', lang, scheme, palette: 'whale' })
        if (device === 'iphone') query.set('device', device)
        await iframe.evaluate((node, src) => { node.src = src }, '/runtime/?' + query)
        const title = frame.getByText(t('邀请成员', 'Invite a member', 'メンバーを招待', '邀請成員'), { exact: true })
        await title.waitFor()
        await title.evaluate(() => document.fonts.ready)
        const png = await iframe.screenshot({ animations: 'disabled' })
        const name = `${specimen}-${device}-${scheme}.webp`
        const file = fileURLToPath(new URL('../public/specimens/' + name, import.meta.url))
        execFileSync('cwebp', ['-quiet', '-lossless', '-o', file, '--', '-'], { input: png })
        console.log(`✓ ${name} (${width}×${height} @2x)`)
      }
      await page.close()
    }
  }
} finally {
  await browser.close()
}
