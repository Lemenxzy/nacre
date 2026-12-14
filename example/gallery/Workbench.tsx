import { Scroll, Text, View, cleanup, computed, effect, signal, untracked } from 'nsh'
import { Button, IconButton, Segmented, Slider, structureTokens } from 'nacre'
import { controlCompanions } from '../../src/style'
import { tx } from '../../docs/i18n'
import { InviteCard } from '../../docs/pages/select.examples'
import { TrafficReport } from '../../docs/pages/segmented.examples'
import { ReplyEditor } from '../../docs/pages/button.examples'
import { CodeBlock, copyForAi, copySource, exampleSource } from './DocPage'
import { applyPreviewTokens, seed } from './themes'

const samples = [
  { value: 'select', label: 'SelectMenu', fn: 'InviteCard', render: InviteCard },
  { value: 'segmented', label: 'Segmented', fn: 'TrafficReport', render: TrafficReport },
  { value: 'button', label: 'Button', fn: 'ReplyEditor', render: ReplyEditor },
]

function TokenEditor(props: { compact: boolean }) {
  const controls = [
    { key: 'r-control-sm', label: tx('控件圆角', 'Corner radius', '角の丸み', '控制項圓角'), min: 0, max: 22 },
    { key: 'control-h-sm', label: tx('控件高度', 'Control height', 'コントロールの高さ', '控制項高度'), min: 24, max: 44 },
    { key: 'control-gap-sm', label: tx('元素间距', 'Item spacing', '要素の間隔', '元素間距'), min: 2, max: 12 },
    { key: 'field-px-sm', label: tx('输入框内边距', 'Field padding', '入力欄の余白', '輸入框內距'), min: 6, max: 24 },
  ]
  const overrides = signal<Record<string, string>>({})
  const values = computed(() => ({ ...structureTokens(seed()), ...overrides() }))
  const theme = () => {
    const result: Record<string, string> = {}
    for (const field of controls) result[field.key] = values()[field.key]!
    return { ...result, ...controlCompanions('sm', false, parseInt(result['r-control-sm']!), parseInt(result['field-px-sm']!)) }
  }
  const json = () => JSON.stringify({ cssVars: { theme: theme() } }, null, 2)
  const reset = () => {
    if (!Object.keys(overrides()).length) return
    overrides.set({})
    applyPreviewTokens({})
  }
  // 桌面使用窗口主题。换预设或离开本页时还原，切换品牌、浅深色和示例时保留调节值。
  effect(() => { seed(); untracked(reset) })
  cleanup(reset)
  const setValue = (key: string, value: number) => {
    overrides.set({ ...overrides(), [key]: value + 'px' })
    applyPreviewTokens(theme())
  }
  return (
    <View class="gap-4 p-4" classList={{ 'w-64 border-r border-border': !props.compact, 'border-b border-border': props.compact }}>
      <View class="flex-row items-center gap-1">
        <Text class="text-body font-medium text-foreground flex-1">theme.json</Text>
        <IconButton testID="lab-reset" size="xs" icon="undo" label={tx('还原默认值', 'Reset tokens', '初期値に戻す', '還原預設值')} onPress={reset} />
        <IconButton testID="lab-copy-theme" size="xs" icon="copy" label={tx('复制主题参数', 'Copy theme tokens', 'テーマをコピー', '複製主題參數')} onPress={() => copySource(json())} />
      </View>
      <Each of={controls} key={item => item.key}>
        {item => (
          <View class="gap-1.5">
            <View class="flex-row items-center justify-between">
              <Text class="text-body text-foreground">{item().label}</Text>
              <Text class="text-small text-muted-foreground tabular-nums">{values()[item().key]}</Text>
            </View>
            <Slider testID={`lab-${item().key}`} label={item().label} min={item().min} max={item().max}
              value={parseInt(values()[item().key]!)} onChange={v => setValue(item().key, v)} />
          </View>
        )}
      </Each>
      <If when={!props.compact}>
        <View class="rounded-lg bg-muted p-3 gap-1.5">
          <Each of={Object.keys(theme())} key={key => key}>
            {key => <View class="flex-row justify-between">
              <Text class="font-mono text-caption text-muted-foreground">{key()}</Text>
              <Text class="font-mono text-caption text-foreground">{theme()[key()]}</Text>
            </View>}
          </Each>
        </View>
      </If>
    </View>
  )
}

export function Workbench(props: { width: number; onNavigate: (key: string) => void }) {
  const selected = signal('select')
  const mode = signal<'controls' | 'code'>('controls')
  const sample = () => samples.find(item => item.value === selected())!
  const compact = () => props.width < 730
  const title = tx('一份 TSX，多种外观', 'One TSX file, different looks', '1 つの TSX で変わる外観', '一份 TSX，多種外觀')
  const code = () => exampleSource(sample().value + '/' + sample().fn)
  const editor = <TokenEditor compact={compact()} />
  return (
    <View class="gap-3" testID="home-lab">
      <View class="flex-row flex-wrap gap-3 items-center justify-between">
        <Text class="text-heading font-semibold text-foreground">{title}</Text>
        <Segmented tabs size="xs" testID="lab-sample" accessibilityLabel={title} options={samples} value={selected()} onChange={selected.set} />
      </View>
      <View class="rounded-xl border border-border overflow-hidden">
        <View class="flex-row flex-wrap gap-2 items-center p-3 border-b border-border">
          <Segmented tabs size="xs" testID="lab-source" accessibilityLabel={tx('示例视图', 'Example view', '表示', '範例檢視')} value={mode()} onChange={mode.set}
            options={[{ value: 'controls', label: 'Tokens' }, { value: 'code', label: 'TSX' }]} />
          <View class="flex-row gap-1 items-center">
            <Text class="font-mono text-small text-muted-foreground">{sample().fn + '.tsx'}</Text>
            <IconButton size="xs" icon="copy" testID="lab-copy" label={tx('复制代码', 'Copy code', 'コードをコピー', '複製程式碼')} onPress={() => copySource(code())} />
          </View>
          <View class="flex-1" />
          <View class="flex-row items-center gap-2">
            <Button size="xs" variant="ghost" testID="lab-api" trailingIcon="external-link" onPress={() => props.onNavigate(sample().value + '#api')}>API</Button>
            <Button size="xs" variant="outline" testID="lab-ai" icon="sparkles" onPress={() => copyForAi(sample().value)}>{tx('复制给 AI', 'Copy for AI', 'AI 用にコピー', '複製給 AI')}</Button>
          </View>
        </View>
        <View classList={{ 'flex-row': !compact() }}>
          <If when={mode() === 'controls'} else={
            <Scroll class="h-[440px] bg-surface" classList={{ 'flex-1 min-w-0': !compact() }}>
              <CodeBlock embedded code={code()} testID="lab-code" />
            </Scroll>
          }>{editor}</If>
          <View class="bg-plane items-center justify-center py-6 px-4 min-w-0" classList={{ 'flex-1': !compact() }}>
            <Each of={[sample()]} key={item => item.value}>
              {item => {
                const Sample = item().render
                return <Sample />
              }}
            </Each>
          </View>
        </View>
      </View>
    </View>
  )
}
