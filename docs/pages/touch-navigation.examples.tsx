import { View, signal } from 'nsh'
import { TouchNavigationBar, TouchTabBar } from 'nacre'
import { tx } from '../i18n'

export function TouchNavigationUsage() {
  const tabs = () => [
    { value: 'chats', label: tx('会话', 'Chats', '会話', '會話'), icon: 'chat' as const, testID: 'touch-example-chats' },
    { value: 'me', label: tx('我的', 'Me', 'マイページ', '我的'), icon: 'user' as const, testID: 'touch-example-me' },
  ]
  const page = signal('chats')
  return <View class="mx-4 h-55 rounded-xl overflow-hidden bg-plane">
    <TouchNavigationBar testID="touch-example-title" title={tabs().find((t) => t.value === page())!.label} />
    <TouchTabBar testID="demo-touch-tabs" tabs={tabs()} value={page()} onChange={(v) => page.set(v)} />
  </View>
}
