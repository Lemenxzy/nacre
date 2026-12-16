// covers: SwipeRow
import { expect, open, test } from 'nsh/test'

// 收起时动作层平移在行外、对读屏隐藏；无头布局不算平移，所以看动作是否进了读屏树
const revealed = (app: Awaited<ReturnType<typeof open>>, selector: string) => app.accessibility(selector) !== null

for (const platform of ['ios', 'android'] as const) {
  test(`${platform}：左滑过阈值露出动作，点动作先收起再回调`, async () => {
    const app = await open('./fixtures/touch-swipe-row.tsx', { platform })
    await app.waitFor('id:row-a')
    expect(revealed(app, 'id:row-a-flag')).toBe(false)
    await app.drag('id:row-a', { x: -220, y: 0 })
    expect(revealed(app, 'id:row-a-flag')).toBe(true)
    expect(revealed(app, 'id:row-a-delete')).toBe(true)
    await app.press('id:row-a-delete')
    expect(app.texts()).toContain('delete-a')
    await app.waitUntil(() => !revealed(app, 'id:row-a-delete'))
  })

  // 松手按位置加 0.2s 惯性投影判断：测试的拖动每帧 10pt，短短一下也是快滑，会按惯性展开
  test(`${platform}：向右滑不展开；快滑按惯性展开，再向右滑收起`, async () => {
    const app = await open('./fixtures/touch-swipe-row.tsx', { platform })
    await app.waitFor('id:row-a')
    await app.drag('id:row-a', { x: 60, y: 0 })
    expect(revealed(app, 'id:row-a-flag')).toBe(false)
    await app.drag('id:row-a', { x: -20, y: 0 })
    expect(revealed(app, 'id:row-a-flag')).toBe(true)
    await app.drag('id:row-a', { x: 60, y: 0 })
    expect(revealed(app, 'id:row-a-flag')).toBe(false)
  })

  test(`${platform}：同时只开一行；展开时点行只收起，不触发行的点按`, async () => {
    const app = await open('./fixtures/touch-swipe-row.tsx', { platform })
    await app.waitFor('id:row-a')
    await app.drag('id:row-a', { x: -220, y: 0 })
    await app.drag('id:row-b', { x: -220, y: 0 })
    expect(revealed(app, 'id:row-b-flag')).toBe(true)
    expect(revealed(app, 'id:row-a-flag')).toBe(false)
    await app.press('id:body-a')
    expect(app.texts()).toContain('closed-a')
    expect(revealed(app, 'id:row-b-flag')).toBe(false)
    await app.press('id:body-a')
    expect(app.texts()).toContain('closed-a,open-a')
  })

  test(`${platform}：慢拖短距离后松手弹回，不展开；慢拖过半则展开`, async () => {
    const app = await open('./fixtures/touch-swipe-row.tsx', { platform })
    await app.waitFor('id:row-a')
    await app.dragAndHold('id:row-a', { x: -40, y: 0 })
    await app.wait(300)
    await app.drop()
    await app.wait(400)
    expect(revealed(app, 'id:row-a-flag')).toBe(false)
    await app.dragAndHold('id:row-a', { x: -120, y: 0 })
    await app.wait(300)
    await app.drop()
    await app.waitUntil(() => revealed(app, 'id:row-a-flag'))
  })

  test(`${platform}：展开的行被移除后，点另一行第一下照常触发`, async () => {
    const app = await open('./fixtures/touch-swipe-row.tsx', { platform })
    await app.waitFor('id:row-a')
    await app.drag('id:row-a', { x: -220, y: 0 })
    expect(revealed(app, 'id:row-a-flag')).toBe(true)
    await app.press('id:remove-a')
    await app.waitUntil(() => app.count('id:row-a') === 0)
    await app.press('id:body-b')
    expect(app.texts()).toContain('open-b')
  })
}
