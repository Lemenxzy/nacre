import { expect, test } from '@playwright/test'

const pickers = [
  { page: 'select' },
  { page: 'combobox' },
  { page: 'combobox', example: 'ComboboxTouchLabels', trigger: 'demo-touch-tags' },
  { page: 'cascader' },
  { page: 'touch-sheet' },
]

async function expectSheetMaterial(content) {
  const opaqueLayers = await content.evaluate((element) => {
    const layers = []
    for (let node = element; node && node.getAttribute('role') !== 'dialog'; node = node.parentElement) {
      const color = getComputedStyle(node).backgroundColor
      if (color.startsWith('rgb(')) layers.push(color)
    }
    return layers
  })
  expect(opaqueLayers).toEqual([])
}

for (const scheme of ['light', 'dark']) {
  for (const picker of pickers) {
    test(`${picker.example ?? picker.page} shares the sheet material in ${scheme} mode`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme })
      await page.goto('/components/' + picker.page + '/?mode=touch')
      const preview = page.locator('nacre-preview')
      await preview.scrollIntoViewIfNeeded()
      const frame = page.frameLocator('nacre-preview iframe')
      if (picker.example) await preview.locator('[data-example]').selectOption(picker.example)
      const trigger = picker.trigger ? frame.getByTestId(picker.trigger) : frame.getByRole('button').first()
      await trigger.click()
      const sheet = frame.getByRole('dialog').last()
      const rows = sheet.locator('[role=radio], [role=checkbox], [data-testid*="-option-"]')
      await expect(rows.first()).toBeVisible()
      await expectSheetMaterial(rows.first())
      const search = sheet.locator('input, textarea').first()
      if (await search.count()) await expectSheetMaterial(search)
      if (picker.example === 'ComboboxTouchLabels') {
        await rows.first().click()
        await expect(rows.first()).toHaveAttribute('aria-checked', 'true')
        await expectSheetMaterial(rows.first())
      }
    })
  }
}
