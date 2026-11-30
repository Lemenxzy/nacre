import { View, signal } from 'nsh'
import { Avatar, Badge, Button, PresenceDot, SIDEBAR_WIDTH, Sidebar, SidebarAccount, SidebarGroup, SidebarItem, animateLayout } from 'nacre'
import { tx } from '../i18n'

const pages = () => [
  { key: 'dashboard', icon: 'dashboard', label: tx('工作看板', 'Dashboard', 'ダッシュボード', '工作看板') },
  { key: 'chat', icon: 'chat', label: tx('会话', 'Chat', '会話', '會話') },
  { key: 'history', icon: 'history', label: tx('会话记录', 'Chat history', '会話記録', '會話記錄') },
] as const

export function SidebarUsage() {
  const current = signal('chat')
  return (
    <View class="h-[240px] rounded-xl border border-border overflow-hidden">
      <Sidebar collapsed={false}>
        <SidebarGroup title={tx('工作台', 'Workbench', 'ワークベンチ', '工作台')}>
          {pages().map((page) => (
            <SidebarItem
              icon={page.icon}
              label={page.label}
              active={current() === page.key}
              trailing={page.key === 'chat' ? <Badge count={3} /> : undefined}
              onPress={() => current.set(page.key)}
            />
          ))}
        </SidebarGroup>
      </Sidebar>
    </View>
  )
}

export function SidebarCollapse() {
  const current = signal('chat')
  const collapsed = signal(false)
  const width = signal(SIDEBAR_WIDTH)
  const toggle = () => {
    animateLayout('spatial')
    collapsed.update((v) => !v)
  }
  return (
    <View class="flex-row flex-wrap items-start gap-4">
      <View class="h-[240px] rounded-xl border border-border overflow-hidden">
        <Sidebar
          collapsed={collapsed()}
          width={width()}
          onResize={(next) => width.set(next)}
          onCollapsedChange={(next) => collapsed.set(next)}
          resizeLabel={tx('调整侧栏宽度', 'Resize sidebar', 'サイドバーの幅を調整', '調整側欄寬度')}
        >
          <SidebarGroup title={tx('工作台', 'Workbench', 'ワークベンチ', '工作台')} collapsed={collapsed()}>
            {pages().map((page) => (
              <SidebarItem
                icon={page.icon}
                label={page.label}
                collapsed={collapsed()}
                active={current() === page.key}
                trailing={page.key === 'chat' ? <Badge testID="demo-collapse-badge" count={3} /> : undefined}
                onPress={() => current.set(page.key)}
              />
            ))}
          </SidebarGroup>
        </Sidebar>
      </View>
      <Button testID="demo-collapse-toggle" size="md" variant="outline" icon="sidebar-left" onPress={toggle}>
        {collapsed() ? tx('展开侧栏', 'Expand sidebar', 'サイドバーを展開', '展開側欄') : tx('收起侧栏', 'Collapse sidebar', 'サイドバーを折りたたむ', '收起側欄')}
      </Button>
    </View>
  )
}

export function SidebarGroups() {
  const current = signal('profile')
  const settingsOpen = signal(true)
  return (
    <View class="h-[280px] rounded-xl border border-border overflow-hidden">
      <Sidebar collapsed={false}>
        <SidebarGroup title={tx('工作台', 'Workbench', 'ワークベンチ', '工作台')}>
          <SidebarItem icon="chat" label={tx('会话', 'Chat', '会話', '會話')} active={current() === 'chat'} onPress={() => current.set('chat')} />
        </SidebarGroup>
        <SidebarGroup
          title={tx('个人设置', 'Personal settings', '個人設定', '個人設定')}
          collapsible
          open={settingsOpen()}
          onOpenChange={(open) => settingsOpen.set(open)}
          expandLabel={tx('展开个人设置', 'Expand personal settings', '個人設定を展開', '展開個人設定')}
          collapseLabel={tx('收起个人设置', 'Collapse personal settings', '個人設定を折りたたむ', '收起個人設定')}
        >
          <SidebarItem icon="user" label={tx('信息设置', 'Profile', 'プロフィール設定', '信息設置')} active={current() === 'profile'} onPress={() => current.set('profile')} />
          <SidebarItem icon="bell" label={tx('通知设置', 'Notifications', '通知設定', '通知設定')} active={current() === 'notify'} onPress={() => current.set('notify')} />
        </SidebarGroup>
      </Sidebar>
    </View>
  )
}

export function SidebarAccountMenu() {
  const open = signal(false)
  const away = signal(false)
  return (
    <View class="h-[160px] rounded-xl border border-border overflow-hidden">
      <Sidebar collapsed={false}>
        <View class="flex-1" />
        {/* 账号菜单按侧栏贴窗口左下定位：放在应用侧栏的最底部 */}
        <SidebarAccount
          testID="demo-account"
          menuTestID="demo-account-menu"
          closeTestID="demo-account-close"
          accessibilityLabel={tx('账号操作', 'Account actions', 'アカウント操作', '賬號操作')}
          tooltip={tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡')}
          avatar={() => <Avatar name={tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡')} self size={28} badge={<PresenceDot ring kind={away() ? 'offline' : 'online'} label={away() ? tx('挂起', 'Suspended', '一時停止', '掛起') : tx('在线', 'Online', 'オンライン', '在線')} />} />}
          name={tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡')}
          status={away() ? tx('挂起 · 不接新会话', 'Suspended · Not taking new chats', '一時停止 · 新規会話を受け付けない', '掛起 · 不接新會話') : tx('在线 · 01:24:08', 'Online · 01:24:08', 'オンライン · 01:24:08', '在線 · 01:24:08')}
          collapsed={false}
          width={SIDEBAR_WIDTH}
          open={open()}
          onPress={() => open.set(true)}
          onClose={() => open.set(false)}
          items={[
            { label: tx('在线', 'Online', 'オンライン', '在線'), presence: 'online', checked: !away(), onSelect: () => away.set(false) },
            { label: tx('挂起', 'Suspended', '一時停止', '掛起'), presence: 'offline', checked: away(), onSelect: () => away.set(true) },
            { type: 'separator' },
            { label: tx('退出登录', 'Sign out', 'ログアウト', '登出'), icon: 'logout', destructive: true, onSelect: () => {} },
          ]}
        />
      </Sidebar>
    </View>
  )
}
