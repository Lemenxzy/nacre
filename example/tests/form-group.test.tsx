// covers: FormGroup, FormRow
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'

test('FormRow：相邻两行之间一条线，末行下面看不到线；线左右各缩进一个内边距：左端对着标签，右端对着控件右缘', async () => {
  const app = await openPage('form-group')
  await app.waitFor('id:form-group-basic')
  const card = app.layout('id:form-group-basic-card')!
  const label = app.layout('id:form-row-a >> text:接收桌面通知')!
  const sw = app.layout('id:form-switch-a')!
  const switchRight = sw.x + sw.width
  for (const id of ['form-row-a-line', 'form-row-b-line']) {
    const line = app.layout(`id:${id}`)!
    expect(line.x).toBe(label.x)
    expect(line.x + line.width).toBe(switchRight)
    expect(line.height).toBe(1)
  }
  const last = app.layout('id:form-row-c-line')
  expect(last === null || last.y >= card.y + card.height - 1).toBe(true)
})

test('FormRow：说明在标签下面；长标签换行，行尾开关仍贴右', async () => {
  const app = await openPage('form-group')
  await app.waitFor('id:form-group-layout')
  const right = (id: string) => { const b = app.layout(`id:${id}`)!; return b.x + b.width }
  expect(right('form-switch-plain')).toBe(right('form-switch-note'))
  expect(right('form-switch-long')).toBe(right('form-switch-note'))
  expect(app.layout('id:form-row-long')!.height).toBeGreaterThan(app.layout('id:form-row-plain')!.height)
  const label = app.layout('id:form-row-note >> text:通知权限')!
  const desc = app.layout('id:form-row-note >> text:会弹出一次系统授权，之后可随时在系统设置里关闭。')!
  expect(desc.y).toBeGreaterThanOrEqual(label.y + label.height)
  expect(desc.x).toBe(label.x)
})

test('FormRow：error 替换 description', async () => {
  const app = await openPage('form-group')
  await app.waitFor('id:form-row-error-msg')
  expect(app.texts()).toContain('请输入昵称')
  expect(app.texts()).not.toContain('客户看到的名字')
})

test('FormRow 整行内容：给 label 时标签在内容上方；不给时读屏名是 accessibilityLabel', async () => {
  const app = await openPage('form-group')
  await app.waitFor('id:form-group-content')
  const label = app.layout('id:form-row-content-labeled >> text:主题色')!
  const content = app.layout('id:form-content-labeled')!
  expect(label.y + label.height).toBeLessThanOrEqual(content.y)
  expect(app.accessibility('id:form-row-content-bare')?.label).toBe('主题')
})

test('FormRow highlighted：为真时出现高亮层，去掉后高亮层卸载', async () => {
  const app = await openPage('form-group')
  await app.waitFor('id:form-row-flash-toggle')
  expect(app.shows('id:form-row-content-labeled-highlight')).toBe(false)
  await app.press('id:form-row-flash-toggle')
  await app.waitFor('id:form-row-content-labeled-highlight')
  await app.press('id:form-row-flash-toggle')
  await app.waitFor('id:form-row-content-labeled-highlight', { state: 'gone' })
})
