// covers: Reveal
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'

test('区块依次出现：三块都显示出来；再播一次时重新挂载、内容不丢', async () => {
  const app = await openPage('motion')
  await app.waitFor('id:reveal-card-2')
  expect(app.texts()).toContain('满意度')
  await app.press('id:reveal-replay')
  await app.waitFor('id:reveal-card-2')
  expect(app.texts()).toContain('会话量')
})
