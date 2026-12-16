import { expect, test } from '@playwright/test'
import { settled } from './settled.mjs'

const pickers = [
  { page: 'select' },
  { page: 'combobox' },
  { page: 'combobox', example: 'ComboboxTouchLabels', trigger: 'demo-touch-tags' },
  { page: 'cascader' },
  { page: 'touch-sheet' },
]

/**
 * 选择面板的面是实底卡片（2026-12-04 起不用玻璃）：从内容往上到 dialog，涂了底色的只有面板自己这一层，
 * 行不另垫底色，与标题栏同底。fill 给了的控件（搜索框）自己允许有一层填充，再往上同样只碰到面板。
 */
async function expectSheetMaterial(content, { fill = false } = {}) {
  const layers = await content.evaluate((element) => {
    const layers = []
    for (let node = element; node && node.getAttribute('role') !== 'dialog'; node = node.parentElement) {
      const color = getComputedStyle(node).backgroundColor
      if (color.startsWith('rgb(')) layers.push(color)
    }
    return layers
  })
  expect(layers.length).toBe(fill ? 2 : 1)
}

for (const scheme of ['light', 'dark']) {
  for (const picker of pickers) {
    test(`${picker.example ?? picker.page} shares the sheet material in ${scheme} mode`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme })
      await page.goto('/components/' + picker.page + '/?mode=touch')
      const preview = page.locator('nacre-preview')
      await preview.scrollIntoViewIfNeeded()
      const frame = page.frameLocator('nacre-preview iframe')
      const trigger = picker.trigger ? frame.getByTestId(picker.trigger) : frame.getByRole('button').first()
      await trigger.click()
      const sheet = frame.getByRole('dialog').last()
      const rows = sheet.locator('[role=radio], [role=checkbox], [data-testid*="-option-"]')
      await expect(rows.first()).toBeVisible()
      await expectSheetMaterial(rows.first())
      const search = sheet.locator('input, textarea').first()
      if (await search.count()) await expectSheetMaterial(search, { fill: true })
      if (picker.example === 'ComboboxTouchLabels') {
        await settled(frame)
        await rows.first().click()
        await expect(rows.first()).toHaveAttribute('aria-checked', 'true')
        await expectSheetMaterial(rows.first())
      }
    })
  }
}
