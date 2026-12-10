import { View, signal } from 'nsh'
import { Icon, SelectMenu, SelectTrigger } from 'nacre'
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
      trigger={<SelectTrigger testID="demo-select-lang-trigger" class="w-40" value={labelOf(lang())} accessibilityLabel={tx('语言', 'Language', '言語', '語言')} />}
    />
  )
}

const STATUSES = [
  { value: 'resolved', label: tx('已解决', 'Resolved', '解決済み', '已解決'), tone: 'success' as const },
  { value: 'processing', label: tx('解决中', 'In progress', '対応中', '解決中'), tone: 'warning' as const },
  { value: 'unresolved', label: tx('未解决', 'Unresolved', '未解決', '未解決'), tone: 'destructive' as const },
]

export function SelectTones() {
  const status = signal('')
  return (
    <SelectMenu
      testID="demo-select-status"
      accessibilityLabel={tx('问题状态', 'Status', 'ステータス', '問題狀態')}
      options={STATUSES}
      value={status()}
      onChange={(value) => status.set(value)}
      trigger={
        <SelectTrigger
          testID="demo-select-status-trigger"
          valueTestID="demo-select-status-value"
          class="w-40"
          value={STATUSES.find((o) => o.value === status())?.label}
          placeholder={tx('问题状态', 'Status', 'ステータス', '問題狀態')}
          accessibilityLabel={tx('问题状态', 'Status', 'ステータス', '問題狀態')}
        />
      }
    />
  )
}

export function SelectPrefix() {
  const lang = signal('zh')
  const line = signal('zh')
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <SelectMenu
        testID="demo-select-globe"
        accessibilityLabel={tx('语言', 'Language', '言語', '語言')}
        options={LANGS}
        value={lang()}
        onChange={(value) => lang.set(value)}
        searchable={false}
        trigger={<SelectTrigger variant="ghost" leading={<Icon name="globe" size={14} color="muted-foreground" />} value={labelOf(lang())} valueTestID="demo-select-globe-value" accessibilityLabel={tx('语言', 'Language', '言語', '語言')} />}
      />
      <SelectMenu
        testID="demo-select-prefix"
        accessibilityLabel={tx('热线', 'Hotline', 'ホットライン', '熱線')}
        options={LANGS}
        value={line()}
        onChange={(value) => line.set(value)}
        searchable={false}
        trigger={<SelectTrigger variant="filled" prefix={tx('热线：', 'Hotline: ', 'ホットライン：', '熱線：')} value={labelOf(line())} valueTestID="demo-select-prefix-value" accessibilityLabel={tx('热线', 'Hotline', 'ホットライン', '熱線')} />}
      />
    </View>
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
            trigger={<SelectTrigger class="w-40" size={size} value={labelOf(lang())} accessibilityLabel={tx('语言', 'Language', '言語', '語言') + ` ${size}`} />}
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
            trigger={<SelectTrigger variant={variant} size="sm" value={labelOf(lang())} accessibilityLabel={tx('语言', 'Language', '言語', '語言') + ` ${variant}`} />}
          />
        )
      })}
    </View>
  )
}
