// covers: StatCardGroup
import { expect, open, test } from 'nsh/test'

test('StatCardGroup：整排放得下时副指标横排；有一张放不下就整排竖排。两种排法下两项的卡底下都不空一行', async () => {
  const app = await open('./fixtures/stat-card-group.tsx', { platform: 'macos', colorScheme: 'light', width: 1000, height: 700 })
  await app.waitFor('id:wide-b3')
  await app.waitUntil(() => app.layout('id:wide-a1')!.y === app.layout('id:wide-a2')!.y)
  const bottom = (id: string) => {
    const box = app.layout(`id:${id}`)!
    return box.y + box.height
  }
  // 宽的一排：横排，两张卡的副指标在同一行，底边对齐，卡等高
  expect(app.layout('id:wide-b1')!.y).toBe(app.layout('id:wide-b3')!.y)
  expect(app.layout('id:wide-a1')!.y).toBe(app.layout('id:wide-b1')!.y)
  expect(bottom('wide-a2')).toBe(bottom('wide-b3'))
  // 窄的一排：三项的卡放不下，两张卡都竖排（两项的那张不单独横排）
  expect(app.layout('id:narrow-b2')!.y).toBeGreaterThan(app.layout('id:narrow-b1')!.y)
  expect(app.layout('id:narrow-a2')!.y).toBeGreaterThan(app.layout('id:narrow-a1')!.y)
  // 竖排时两项的卡把两行分到上下两端：首行对着旁边的第一行，末行对着旁边的第三行，底下不空
  expect(app.layout('id:narrow-a1')!.y).toBe(app.layout('id:narrow-b1')!.y)
  expect(app.layout('id:narrow-a2')!.y).toBe(app.layout('id:narrow-b3')!.y)
})

test('StatCardGroup joined：一个面板分格，两格等高，副指标的横线在同一高度', async () => {
  const app = await open('./fixtures/stat-card-group.tsx', { platform: 'macos', width: 1000, height: 900 })
  await app.waitFor('id:joined-a')
  const a = app.layout('id:joined-a')!
  const b = app.layout('id:joined-b')!
  const group = app.layout('id:joined')!
  expect(a.height).toBe(b.height)
  // 两格紧挨（共用一根竖线），合起来铺满面板（左右各 1pt 边）
  expect(Math.abs(b.x - (a.x + a.width) + 1)).toBeLessThan(1)
  expect(Math.abs(a.width + b.width - 1 - (group.width - 2))).toBeLessThan(1.5)
  // 副指标第一项的顶在同一高度（横线连成一条）
  expect(app.layout('id:joined-a1')!.y).toBe(app.layout('id:joined-b1')!.y)
})
