import { View, signal } from 'nsh'
import { StatCard, TOUCH } from 'nacre'
import { tx } from '../i18n'

export function StatCardUsage() {
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <StatCard title={tx('接待量', 'Chats handled', '対応件数', '接待量')} value="1,284" delta={{ label: tx('较昨日 +5.0%', '+5.0% vs. yesterday', '前日比 +5.0%', '較昨日 +5.0%'), trend: 'up', tone: 'good' }} />
      <StatCard title={tx('平均响应时长', 'Avg. response time', '平均応答時間', '平均響應時長')} value="38s" delta={{ label: tx('较昨日 +12.0%', '+12.0% vs. yesterday', '前日比 +12.0%', '較昨日 +12.0%'), trend: 'up', tone: 'bad' }} />
    </View>
  )
}

export function StatCardDetail() {
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <StatCard
        title={tx('接待量', 'Chats handled', '対応件数', '接待量')}
        help={tx('今日已接入的会话数', 'Chats accepted today', '本日受け付けたチャット数', '今日已接入的會話數')}
        value="1,284"
        delta={{ label: tx('较昨日 +5.0%', '+5.0% vs. yesterday', '前日比 +5.0%', '較昨日 +5.0%'), trend: 'up', tone: 'good' }}
        extra={[
          { label: tx('人工接待', 'Handled by agents', 'エージェント対応', '人工接待'), value: '932', help: tx('转人工后由坐席接待', 'Handled by an agent after transfer to a human', '有人対応に切り替えた後、エージェントが対応', '轉人工後由坐席接待') },
          { label: tx('机器人接待', 'Handled by bot', 'ボット対応', '機器人接待'), value: '352' },
        ]}
      />
      <StatCard
        title={tx('平均排队时长', 'Avg. queue time', '平均待ち時間', '平均排隊時長')}
        value="1m 12s"
        delta={{ label: tx('较昨日 -8.0%', '-8.0% vs. yesterday', '前日比 -8.0%', '較昨日 -8.0%'), trend: 'down', tone: 'good' }}
        extra={[
          { label: tx('最长排队', 'Longest wait', '最長待ち時間', '最長排隊'), value: '6m 40s' },
          { label: tx('放弃排队', 'Abandoned', '待ち放棄', '放棄排隊'), value: '17' },
        ]}
      />
    </View>
  )
}

export function StatCardSelectable() {
  const metric = signal('sessions')
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <StatCard title={tx('接待量', 'Chats handled', '対応件数', '接待量')} value="1,284" selected={metric() === 'sessions'} onPress={() => metric.set('sessions')} />
      <StatCard title={tx('平均响应时长', 'Avg. response time', '平均応答時間', '平均響應時長')} value="38s" selected={metric() === 'response'} onPress={() => metric.set('response')} />
      <StatCard title={tx('满意度', 'Satisfaction', '満足度', '滿意度')} value="96.2%" selected={metric() === 'csat'} onPress={() => metric.set('csat')} />
    </View>
  )
}

export function StatCardStates() {
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'flex-row p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <StatCard title={tx('一次解决率', 'First contact resolution', '一次解決率', '一次解決率')} value="– –" muted note={tx('当前条件下不可用', 'Unavailable under current filters', '現在の条件では利用できません', '當前條件下不可用')} />
      <StatCard title={tx('满意度', 'Satisfaction', '満足度', '滿意度')} />
      <StatCard icon="headset" title={tx('在线坐席', 'Online agents', 'オンラインのエージェント', '在線坐席')} value="42" delta={{ label: tx('较昨日 +3', '+3 vs. yesterday', '前日比 +3', '較昨日 +3'), trend: 'up' }} />
    </View>
  )
}
