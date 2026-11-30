import { Text, View, signal } from 'nsh'
import { Button, Icon, IconButton, Segmented, ToolbarButton, TEXT_SIZE } from 'nacre'
import { CallPanelHeader, CallStatusCard } from 'nacre/call'
import type { CallStatusCardProps } from 'nacre/call'
import { tx } from '../i18n'

export function CallStatusCardUsage() {
  const phase = signal<CallStatusCardProps['phase']>('connected')
  const muted = signal(false)
  const hotline = tx('香港热线', 'Hong Kong hotline', '香港ホットライン', '香港熱線')
  const labels = {
    offline: tx('已下线', 'Offline', 'オフライン', '已下線'), idle: tx('待机', 'Idle', '待機中', '待機'),
    ringing: tx('振铃中', 'Ringing', '着信中', '響鈴中'), connected: tx('通话中', 'Connected', '通話中', '通話中'),
  }
  return (
    <View class="items-start gap-3">
      <Segmented accessibilityLabel={tx('通话状态', 'Call state', '通話状態', '通話狀態')} value={phase()}
        onChange={(value) => { phase.set(value); muted.set(false) }}
        options={(Object.keys(labels) as (keyof typeof labels)[]).map((value) => ({ value, label: labels[value] }))} />
      <View class="w-60">
        <CallStatusCard testID="demo-hotline" phase={phase()} hotline={hotline} accessibilityLabel={hotline}
          headerEnd={<Text class={`flex-1 text-right ${TEXT_SIZE.small} text-muted-foreground`}>{labels[phase()]}</Text>}>
          <If when={phase() === 'connected' || phase() === 'ringing'}>
            <Text class={`${TEXT_SIZE.title} text-foreground`}>+852 5555 0123</Text>
            <If when={phase() === 'connected'} else={<Button variant="primary" size="sm" onPress={() => phase.set('connected')}>{tx('接听', 'Answer', '応答', '接聽')}</Button>}>
              <Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>01:05</Text>
              <ToolbarButton variant="control" icon="headset" label={muted() ? tx('取消静音', 'Unmute', 'ミュート解除', '取消靜音') : tx('静音', 'Mute', 'ミュート', '靜音')}
                pressed={muted()} onPress={() => muted.set(!muted())} />
              <Button testID="demo-hotline-end" variant="primary" tone="danger" size="sm" onPress={() => { phase.set('idle'); muted.set(false) }}>{tx('挂断', 'End call', '終了', '掛斷')}</Button>
            </If>
          </If>
        </CallStatusCard>
      </View>
    </View>
  )
}

export function CallPanelHeaderExample() {
  const hotline = tx('香港热线', 'Hong Kong hotline', '香港ホットライン', '香港熱線')
  const dialer = signal(true)
  return (
    <View class="flex-row flex-wrap gap-3">
      <View class="w-64 rounded-lg border border-border bg-popover overflow-hidden">
        <CallPanelHeader testID="demo-incoming-header" title={tx('来电呼入', 'Incoming call', '着信', '來電呼入')} meta={hotline}
          icon={(glyph) => <Icon name="phone" size={glyph.size} color={glyph.color} />} />
        <Text class={`px-4 py-3 ${TEXT_SIZE.body} text-popover-foreground`}>+852 5555 0123</Text>
      </View>
      <If when={dialer()} else={<Button size="sm" onPress={() => dialer.set(true)}>{tx('打开拨号盘', 'Open dialer', 'ダイヤルを開く', '開啟撥號盤')}</Button>}>
        <View class="w-64 rounded-lg border border-border bg-popover overflow-hidden">
          <CallPanelHeader title={hotline} subtitle="+852 5555 0100"
            actions={<IconButton icon="close" label={tx('关闭', 'Close', '閉じる', '關閉')} onPress={() => dialer.set(false)} />} />
        </View>
      </If>
    </View>
  )
}
