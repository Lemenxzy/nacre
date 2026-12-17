import { Text, View, signal } from 'nsh'
import { Radio, RadioGroup as BaseRadioGroup } from 'nsh/base'
import { Icon } from './Icon'
import { FOCUS_RING, POINTER } from './motion'
import { TRANSITION } from './motionTokens'
import { TEXT_SIZE } from './textSize'

export type LanguageOption<T extends string> = {
  value: T
  /** 这门语言自己的写法（「日本語」）：卡上的名字，也是读屏名 */
  label: string
  /** 当前界面语言下的译名（「日语」），名字下面的灰字；不给时这一行留空，卡片仍等高 */
  description?: string
  /** 名字行右端的淡色字形（简、繁、Aa、あ） */
  glyph: string
  /** 预览里一来一回两条气泡，用这门语言的真实句子 */
  sample: { incoming: string; outgoing: string }
}

export type LanguagePickerProps<T extends string> = {
  options: readonly LanguageOption<T>[]
  value: T
  onChange: (value: T) => void
  /** 整组的读屏名 */
  accessibilityLabel: string
  testID?: string
}

const CARD_MIN = 128
const GAP = 12

function Preview<T extends string>(props: { option: LanguageOption<T> }) {
  return (
    <View class="h-18 flex-row rounded-lg overflow-hidden border border-border bg-background">
      <View class="w-1/5 px-1.5 pt-2.5 gap-1 bg-sidebar">
        <View class="h-1 w-full rounded-full bg-muted-foreground opacity-40" />
        <View class="h-1 w-2/3 rounded-full bg-muted-foreground opacity-40" />
      </View>
      <View class="flex-1 min-w-0 px-2 pb-2 justify-end gap-1.5">
        <View class="self-start max-w-full rounded-md px-1.5 bg-bubble-other">
          <Text class={`${TEXT_SIZE.caption} text-foreground truncate`}>{props.option.sample.incoming}</Text>
        </View>
        <View class="self-end max-w-full rounded-md px-1.5 bg-bubble-self">
          <Text class={`${TEXT_SIZE.caption} text-bubble-self-foreground truncate`}>{props.option.sample.outgoing}</Text>
        </View>
      </View>
    </View>
  )
}

/**
 * 界面语言单选（同 ThemePicker 的预览卡）：上半是缩小的会话窗口，两条气泡写这门语言的真实句子；下面是自称（行尾一个淡色字形）与当前语言下的译名。
 * 宽度放得下四张就横排，放不下排成两列。是一组单选（nsh/base RadioGroup）：方向键在卡间走、Tab 只停一次
 */
export function LanguagePicker<T extends string>(props: LanguagePickerProps<T>) {
  const width = signal(0)
  const columns = () => {
    const count = props.options.length
    return width() > 0 && width() < count * CARD_MIN + (count - 1) * GAP ? Math.min(2, count) : count
  }
  const rows = () => {
    const out: LanguageOption<T>[][] = []
    for (let i = 0; i < props.options.length; i += columns()) out.push(props.options.slice(i, i + columns()))
    return out
  }
  return (
    <View class="w-full" onLayout={(e) => width.set(e.bounds.size.width)}>
      <BaseRadioGroup testID={props.testID} accessibilityLabel={props.accessibilityLabel} class="gap-3">
        <Each of={rows()} key={(row) => row.map((option) => option.value).join()}>
          {(row) => (
            <View class="flex-row gap-3">
              <Each of={row()} key={(option) => option.value}>
                {(option) => {
                  const checked = () => props.value === option().value
                  return (
                    <Radio
                      testID={props.testID ? `${props.testID}-${option().value}` : undefined}
                      accessibilityLabel={option().label}
                      checked={checked()}
                      onChange={() => props.onChange(option().value)}
                      class={`flex-1 min-w-0 p-1.5 gap-2 rounded-xl border bg-card overflow-hidden ${TRANSITION.color} ${FOCUS_RING} ${POINTER}`}
                      classList={{ 'border-primary': checked(), 'border-border hover:border-input': !checked() }}
                    >
                      <Preview option={option()} />
                      <View class="px-1 pb-1">
                        <View class="flex-row items-baseline gap-2">
                          <Text class={`flex-1 min-w-0 ${TEXT_SIZE.small} font-medium text-foreground truncate`}>{option().label}</Text>
                          <Text class={`${TEXT_SIZE.small} font-semibold text-text-tertiary`}>{option().glyph}</Text>
                        </View>
                        <If when={option().description} else={<View class="h-4" />}>
                          <Text class={`${TEXT_SIZE.caption} text-muted-foreground truncate`}>{option().description}</Text>
                        </If>
                      </View>
                      <If when={checked()}>
                        <View class="absolute top-2.5 right-2.5 w-4 h-4 rounded-full items-center justify-center bg-primary">
                          <Icon name="check" size={12} color="primary-foreground" />
                        </View>
                      </If>
                    </Radio>
                  )
                }}
              </Each>
            </View>
          )}
        </Each>
      </BaseRadioGroup>
    </View>
  )
}
