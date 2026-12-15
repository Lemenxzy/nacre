import { cleanup, computed, effect, signal, untracked } from 'nsh'
import { TOUCH, structureTokens, touchStructureTokens } from 'nacre'
import { controlCompanions } from '../../src/style'
import { tx } from '../../docs/i18n'
import { InviteCard } from '../../docs/pages/select.examples'
import { TrafficReport } from '../../docs/pages/segmented.examples'
import { ReplyEditor } from '../../docs/pages/button.examples'
import { applyPreviewTokens, seed } from './themes'

export const samples = [
  { value: 'select', label: 'SelectMenu', fn: 'InviteCard', render: InviteCard },
  { value: 'segmented', label: 'Segmented', fn: 'TrafficReport', render: TrafficReport },
  { value: 'button', label: 'Button', fn: 'ReplyEditor', render: ReplyEditor },
]

export function createTokenEditor() {
  const controls = [
    { key: 'r-control-sm', label: tx('控件圆角', 'Corner radius', '角の丸み', '控制項圓角'), min: 0, max: 22 },
    { key: 'control-h-sm', label: tx('控件高度', 'Control height', 'コントロールの高さ', '控制項高度'), min: TOUCH ? 32 : 24, max: 44 },
    { key: 'control-gap-sm', label: tx('元素间距', 'Item spacing', '要素の間隔', '元素間距'), min: 2, max: 12 },
    { key: 'field-px-sm', label: tx('输入框内边距', 'Field padding', '入力欄の余白', '輸入框內距'), min: 6, max: 24 },
  ]
  const overrides = signal<Record<string, string>>({})
  const values = computed(() => ({ ...(TOUCH ? touchStructureTokens(seed()) : structureTokens(seed())), ...overrides() }))
  const theme = () => {
    const result: Record<string, string> = {}
    for (const field of controls) result[field.key] = values()[field.key]!
    return { ...result, ...controlCompanions('sm', TOUCH, parseInt(result['r-control-sm']!), parseInt(result['field-px-sm']!)) }
  }
  const json = () => JSON.stringify({ cssVars: { theme: theme() } }, null, 2)
  const reset = () => {
    if (!Object.keys(overrides()).length) return
    overrides.set({})
    applyPreviewTokens({})
  }
  // 使用窗口主题。换预设或离开本页时还原，切换品牌、浅深色和示例时保留调节值。
  effect(() => { seed(); untracked(reset) })
  cleanup(reset)
  const setValue = (key: string, value: number) => {
    overrides.set({ ...overrides(), [key]: value + 'px' })
    applyPreviewTokens(theme())
  }
  return { controls, values, theme, json, reset, setValue }
}
