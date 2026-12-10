import { canonicalPageKey } from '../../docs/page-aliases'
import { Scroll, View, safeArea, signal } from 'nsh'
import { applyScheme } from './themes'
import { createNavStack, NavPage, NavStack } from 'nsh/base'
import { Icon, PresenceDot, ToastHost, TouchAction, TouchComboboxSheet, TouchGroup, TouchNavigationBar, TouchRow, TextField, TouchTabBar, TouchValueRow } from 'nacre'
import { hasTouchPage, TouchCatalog, TouchCatalogDetail } from './TouchCatalog'
import { tx } from '../../docs/i18n'
import { DOC_LOCALES, LOCALE_LABELS } from '../../docs/locale'
import { galleryLocale, setGalleryLocale } from './lang'

export function TouchGallery(props: { initialPage?: string; onNavigate?: (key: string) => void } = {}) {
  const initial = canonicalPageKey(props.initialPage ?? '')
  const tab = signal<'controls' | 'form' | 'settings'>('controls')
  const catalog = createNavStack<string>(initial && hasTouchPage(initial) ? ['catalog', initial] : ['catalog'])
  const settings = () => tx('设置', 'Settings', '設定', '設定')
  const sheet = signal<'status' | 'language' | 'appearance' | null>(null)
  const status = signal('online')
  const appearance = signal<'system' | 'light' | 'dark'>('system')
  const note = signal('')
  const controls = () => tx('控件', 'Controls', 'コントロール', '控制項')
  const form = () => tx('表单', 'Form', 'フォーム', '表單')
  const statusTitle = () => tx('接待状态', 'Agent status', '受付状態', '接待狀態')
  const language = () => tx('语言', 'Language', '言語', '語言')
  const scheme = () => tx('外观', 'Appearance', '外観', '外觀')
  const statuses = () => [
    { value: 'online', label: tx('在线', 'Online', 'オンライン', '在線') },
    { value: 'break', label: tx('休息', 'On break', '休憩中', '休息') },
    { value: 'offline', label: tx('离线', 'Offline', 'オフライン', '離線') },
  ] as const
  const schemes = () => [
    { value: 'system', label: tx('跟随系统', 'System', 'システム', '跟隨系統') },
    { value: 'light', label: tx('浅色', 'Light', 'ライト', '淺色') },
    { value: 'dark', label: tx('深色', 'Dark', 'ダーク', '深色') },
  ] as const
  return (
    <View testID="touch-gallery" class="flex-1" classList={{ 'bg-background': tab() === 'controls', 'bg-plane': tab() !== 'controls' }} style={{ paddingTop: safeArea().top }}>
      <If when={tab() !== 'controls'}><TouchNavigationBar title={tab() === 'form' ? form() : settings()} /></If>
      <View class="flex-1" classList={{ hidden: tab() !== 'controls' }}>
        <NavStack state={catalog} class="flex-1" onChange={({ routes }) => props.onNavigate?.(routes[routes.length - 1] ?? 'catalog')}>{(route) => (
          <NavPage headerVisible={false} class="flex-1 bg-background">
            {route === 'catalog' ? <TouchCatalog onOpen={(key) => catalog.push(key)} /> : (
              <View class="flex-1" style={{ paddingBottom: safeArea().bottom }}>
                <TouchCatalogDetail pageKey={route} onOpen={(key) => catalog.push(key)} onBack={() => catalog.pop()} />
              </View>
            )}
          </NavPage>
        )}</NavStack>
      </View>
      <If when={tab() !== 'controls'}>
        <Scroll class="flex-1">
          <View class="gap-4 py-4">
            <If when={tab() === 'settings'} else={
              <TouchGroup title={tx('会话备注', 'Chat note', '会話メモ', '會話備註')}>
                <TextField testID="touch-note" multiline accessibilityLabel={tx('备注', 'Note', 'メモ', '備註')} placeholder={tx('备注', 'Note', 'メモ', '備註')} maxLength={120} counter value={note()} onChange={(v) => note.set(v)} />
              </TouchGroup>
            }>
              <TouchGroup title={tx('选择面板', 'Selection sheets', '選択シート', '選擇面板')}>
                <TouchValueRow testID="touch-status" label={statusTitle()} value={statuses().find((s) => s.value === status())?.label} onPress={() => sheet.set('status')} />
                <TouchValueRow testID="touch-language" label={language()} value={LOCALE_LABELS[galleryLocale()]} onPress={() => sheet.set('language')} />
                <TouchValueRow testID="touch-appearance" label={scheme()} value={schemes().find((s) => s.value === appearance())?.label} onPress={() => sheet.set('appearance')} />
              </TouchGroup>
              <TouchGroup title={tx('工具栏操作', 'Toolbar action', 'ツールバー操作', '工具列操作')}>
                <TouchRow label={tx('会话备注', 'Chat note', '会話メモ', '會話備註')} trailing={
                  <TouchAction testID="touch-edit" label={tx('编辑备注', 'Edit note', 'メモを編集', '編輯備註')} onPress={() => tab.set('form')}>
                    <Icon name="pencil" size={20} color="brand-text" />
                  </TouchAction>
                } />
              </TouchGroup>
            </If>
          </View>
        </Scroll>
      </If>
      <If when={catalog.routes().length === 1}><TouchTabBar value={tab()} onChange={(value) => tab.set(value)} tabs={[
        { value: 'controls', label: controls(), icon: 'dashboard', testID: 'touch-tab-controls' },
        { value: 'form', label: form(), icon: 'pencil', testID: 'touch-tab-form' },
        { value: 'settings', label: settings(), icon: 'settings', testID: 'touch-tab-settings' },
      ]} /></If>
      <If when={sheet()}>{(kind) => (
        <TouchComboboxSheet testID="touch-picker" open title={kind() === 'status' ? statusTitle() : kind() === 'appearance' ? scheme() : language()}
          options={kind() === 'status' ? statuses() : kind() === 'appearance' ? schemes() : DOC_LOCALES.map((value) => ({ value, label: LOCALE_LABELS[value] }))}
          leading={kind() === 'status' ? (value) => {
            const item = statuses().find((s) => s.value === value)
            return item ? <PresenceDot kind={item.value} label={item.label} /> : null
          } : undefined}
          value={[kind() === 'status' ? status() : kind() === 'appearance' ? appearance() : galleryLocale()]}
          onChange={([value]) => {
            if (kind() === 'status' && value) status.set(value)
            if (kind() === 'language') {
              const locale = DOC_LOCALES.find((l) => l === value)
              if (locale) setGalleryLocale(locale)
            }
            if (kind() === 'appearance') {
              const selected = schemes().find((s) => s.value === value)
              if (selected) { appearance.set(selected.value); applyScheme(selected.value) }
            }
          }}
          onDone={() => sheet.set(null)} />
      )}</If>
      <ToastHost />
    </View>
  )
}
