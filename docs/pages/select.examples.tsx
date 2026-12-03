import { View, signal } from 'nsh'
import { SelectMenu, SelectTrigger } from 'nacre'
import { tx } from '../i18n'

const LANGS = [
  { value: 'zh', label: '简体中文' },
  { value: 'hk', label: '繁體中文' },
  { value: 'en', label: 'English' },
]
const labelOf = (value: string) => LANGS.find((o) => o.value === value)?.label

export function SelectUsage() {
  const lang = signal('zh')
  return (
    <SelectMenu
      testID="demo-select-lang"
      accessibilityLabel={tx('语言', 'Language', '言語', '語言')}
      options={LANGS}
      value={lang()}
      onChange={(value) => lang.set(value)}
      searchable={false}
      trigger={(open) => <SelectTrigger class="w-40" expanded={open()} value={labelOf(lang())} accessibilityLabel={tx('语言', 'Language', '言語', '語言')} />}
    />
  )
}

export function SelectStates() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <SelectTrigger class="w-40" placeholder={tx('请选择', 'Choose…', '選択してください', '請選擇')} accessibilityLabel={tx('分类', 'Category', 'カテゴリ', '分類')} />
      <SelectTrigger class="w-40" placeholder={tx('必填未选', 'Required', '必須', '必填未選')} invalid accessibilityLabel={tx('状态', 'Status', 'ステータス', '狀態')} />
      <SelectTrigger class="w-40" value={tx('已解决', 'Resolved', '解決済み', '已解決')} disabled accessibilityLabel={tx('结果', 'Result', '結果', '結果')} />
    </View>
  )
}

export function SelectSizes() {
  return (
    <View class="gap-2">
      {(['xs', 'sm', 'md', 'lg'] as const).map((size) => {
        const lang = signal('zh')
        return (
          <SelectMenu
            testID={`demo-select-size-${size}`}
            accessibilityLabel={tx('语言', 'Language', '言語', '語言') + ` ${size}`}
            options={LANGS}
            value={lang()}
            onChange={(value) => lang.set(value)}
            searchable={false}
            trigger={(open) => <SelectTrigger class="w-40" size={size} expanded={open()} value={labelOf(lang())} accessibilityLabel={tx('语言', 'Language', '言語', '語言') + ` ${size}`} />}
          />
        )
      })}
      {(['filled', 'ghost'] as const).map((variant) => {
        const lang = signal('zh')
        return (
          <SelectMenu
            testID={`demo-select-${variant}`}
            accessibilityLabel={tx('语言', 'Language', '言語', '語言') + ` ${variant}`}
            options={LANGS}
            value={lang()}
            onChange={(value) => lang.set(value)}
            searchable={false}
            trigger={(open) => <SelectTrigger variant={variant} size="sm" expanded={open()} value={labelOf(lang())} accessibilityLabel={tx('语言', 'Language', '言語', '語言') + ` ${variant}`} />}
          />
        )
      })}
    </View>
  )
}
