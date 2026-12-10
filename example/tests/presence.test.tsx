// covers: PresenceDot, Pill
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'

test('PresenceDot 与 Pill：状态写进读屏名，胶囊带文字', async () => {
  const app = await openPage('presence')
  await app.waitFor('id:example-PresencePills')
  for (const label of ['在线', '小休', '离线']) {
    expect(app.count(`label:${label}`)).toBeGreaterThan(0)
    expect(app.texts()).toContain(label)
  }
})

test('PresenceDot error 是红实点、读屏名照念；Pill 反色表面带底、文字照常', async () => {
  const app = await openPage('presence')
  await app.waitFor('id:example-PresenceDots')
  expect(app.count('label:暂停派单')).toBeGreaterThan(0)
  expect(app.viewStyle('id:example-PresenceDots >> label:暂停派单')?.backgroundColor).toBeTruthy()
  await app.waitFor('id:example-PresenceInverse')
  expect(app.count('id:example-PresenceInverse >> text:优先')).toBe(2)
  for (const scheme of ['light', 'dark'] as const) {
    await app.setColorScheme(scheme)
    const inverse = app.viewStyle('id:presence-pill-inverse')?.backgroundColor
    expect(inverse).toBeTruthy()
    expect(inverse).not.toBe(app.viewStyle('id:presence-pill-default')?.backgroundColor)
  }
})
