import { Scroll, Text, View, signal } from 'nsh'
import { Button, IconButton, Segmented, Slider, TouchGroup, TouchRow } from 'nacre'
import { tx } from '../../docs/i18n'
import { CodeBlock, copySource, exampleSource } from './DocPage'
import { createTokenEditor, samples } from './workbenchData'

export const labTitle = () => tx('主题实验室', 'Theme lab', 'テーマラボ', '主題實驗室')

export function TouchWorkbench() {
  const selected = signal('select')
  const code = signal(false)
  const sample = () => samples.find(s => s.value === selected())!
  const { controls, values, setValue, reset, json } = createTokenEditor()
  return <View class="flex-1 gap-3">
    <View class="mx-4 pt-2">
      <Segmented fill testID="lab-sample" accessibilityLabel={labTitle()} options={samples} value={selected()} onChange={selected.set} />
    </View>
    <Scroll class="flex-1" testID="lab-scroll" keyboardShouldPersistTaps="handled">
      <View class="gap-4 pb-8 pt-1">
        <View class="px-4 items-center">
          <Each of={[sample()]} key={item => item.value}>
            {item => {
              const Sample = item().render
              return <Sample />
            }}
          </Each>
        </View>
        <View class="flex-row mx-4 gap-2 items-center">
          <Button testID="lab-source" variant="subtle" icon="file" pressed={code()} onPress={() => code.set(!code())}>TSX</Button>
          <View class="flex-1" />
          <IconButton testID="lab-reset" icon="undo" label={tx('还原默认值', 'Reset tokens', '初期値に戻す', '還原預設值')} onPress={reset} />
          <Button testID="lab-copy-theme" variant="subtle" icon="copy" onPress={() => copySource(json())}>theme.json</Button>
        </View>
        <If when={code()} else={
          <TouchGroup>
            <Each of={controls} key={item => item.key}>
              {item => <TouchRow content={
                <View class="gap-1">
                  <View class="flex-row items-center">
                    <Text class="flex-1 text-m-body text-foreground">{item().label}</Text>
                    <Text class="text-m-small text-muted-foreground tabular-nums">{values()[item().key]}</Text>
                  </View>
                  <Slider testID={'lab-' + item().key} label={item().label} min={item().min} max={item().max}
                    value={parseInt(values()[item().key]!)} onChange={v => setValue(item().key, v)} />
                </View>
              } />}
            </Each>
          </TouchGroup>
        }>
          <View class="mx-4 p-2 rounded-2xl bg-card">
            <CodeBlock phone testID="lab-source-code" code={exampleSource(sample().value + '/' + sample().fn)} />
          </View>
        </If>
      </View>
    </Scroll>
  </View>
}
