import { Text, View, signal } from 'nsh'
import { Avatar, Badge, PresenceDot, TEXT_SIZE } from 'nacre'
import { tx } from '../i18n'

export function AvatarUsage() {
  return (
    <View class="flex-row items-center gap-2">
      <Avatar name={tx("陈智源", "Chen Zhiyuan", "Chen Zhiyuan", "陈智源")} />
      <Text class={`${TEXT_SIZE.small} text-foreground`}>{tx('陈智源', 'Chen Zhiyuan', 'Chen Zhiyuan', '陈智源')}</Text>
    </View>
  )
}

export function AvatarSizes() {
  return (
    <View class="flex-row items-center gap-3">
      <Avatar name={tx('陈智源', 'Chen Zhiyuan', 'Chen Zhiyuan', '陈智源')} size={24} />
      <Avatar name={tx('陈智源', 'Chen Zhiyuan', 'Chen Zhiyuan', '陈智源')} size={28} />
      <Avatar testID="avatar-36" name={tx('陈智源', 'Chen Zhiyuan', 'Chen Zhiyuan', '陈智源')} size={36} />
    </View>
  )
}

export function AvatarFallback() {
  return (
    <View class="flex-row items-center gap-3">
      <Avatar name={tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡')} size={36} />
      <Avatar name={tx('客户', 'Customer', '顧客', '客戶')} person size={36} fallbackTestID="avatar-person" />
      <Avatar name={tx('客户', 'Customer', '顧客', '客戶')} person size={36} tone={['secondary', 'foreground']} />
    </View>
  )
}

export function AvatarSelf() {
  return (
    <View class="flex-row items-center gap-3">
      <Avatar name={tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡')} size={36} />
      <Avatar name={tx('陈智源', 'Chen Zhiyuan', 'Chen Zhiyuan', '陈智源')} size={36} self />
    </View>
  )
}

export function AvatarWithPresence() {
  return (
    <View class="flex-row items-center gap-3">
      <Avatar name={tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡')} size={36} badge={<PresenceDot ring kind="online" label={tx('在线', 'Online', 'オンライン', '在線')} />} />
      <Avatar name={tx('王思敏', 'Wang Simin', 'Wang Simin', '王思敏')} size={36} badge={<PresenceDot ring kind="offline" label={tx('离线', 'Offline', 'オフライン', '離線')} />} />
      <Avatar
        testID="avatar-two-badges"
        name={tx('客户', 'Customer', '顧客', '客戶')}
        size={40}
        person
        topBadge={<PresenceDot testID="avatar-top-status" ring kind="online" label={tx('在线', 'Online', 'オンライン', '在線')} />}
        badge={<Badge testID="avatar-bottom-alert" dot ring label={tx('有新消息', 'New messages', '新着メッセージ', '有新訊息')} />}
      />
    </View>
  )
}

export function AvatarPressable() {
  const open = signal(false)
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Avatar
        testID="avatar-pressable"
        name={tx('客户', 'Customer', '顧客', '客戶')}
        person
        size={36}
        tone={['secondary', 'foreground']}
        label={tx('查看客户信息', 'View customer info', '顧客情報を表示', '查看客戶資訊')}
        expanded={open()}
        onPress={() => open.update((v) => !v)}
      />
      <Text testID="avatar-pressable-state" class={`${TEXT_SIZE.small} text-muted-foreground`}>
        {open() ? tx('客户栏已打开', 'Customer panel open', '顧客パネルを表示中', '客戶欄已打開') : tx('点头像打开客户栏', 'Click the avatar to open the customer panel', 'アバターをクリックして顧客パネルを開く', '點頭像打開客戶欄')}
      </Text>
    </View>
  )
}
