// covers: Cascader, Combobox, DropdownMenu, CommandPalette
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import { shotOf } from './shotOf'

for (const [page, trigger, popup] of [
  ['cascader', 'id:demo-cascader', 'id:demo-cascader-popup'],
  ['combobox', 'id:demo-combo-list', 'id:demo-combo-list-search'],
  ['dropdown-menu', 'id:example-DropdownMenuEntries >> text:操作', 'text:复制链接'],
  ['command-palette', 'id:demo-cmdp-trigger', 'id:demo-cmdp'],
] as const) {
  test(`菜单当前行浅深色：${page}`, async () => {
    const app = await openPage(page)
    await app.press(trigger)
    await app.waitFor(popup)
    await app.keyboard.press('down')
    await app.wait(150)
    await shotOf(app, `.nsh/shots/menu-current-${page}-light.png`)
    await app.setColorScheme('dark')
    await app.wait(150)
    await shotOf(app, `.nsh/shots/menu-current-${page}-dark.png`)
    expect(app.shows(popup)).toBe(true)
  })
}
