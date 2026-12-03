import { View, mount } from 'nsh'
import { StatCard, StatCardGroup } from 'nacre'

// 一排托盘式指标卡：第一张两项副指标、后两张三项。宽的一排横排，窄的一排（放不下最长标签）整排竖排
const cards = (prefix: string) => (
  <>
    <StatCard variant="tray" testID={`${prefix}-a`} title="接入会话量" value="128" extra={[
      { testID: `${prefix}-a1`, label: '转接量', value: '6' },
      { testID: `${prefix}-a2`, label: '总消息量', value: '1,234' },
    ]} />
    <StatCard variant="tray" testID={`${prefix}-b`} title="平均首次响应时间" value="42s" extra={[
      { testID: `${prefix}-b1`, label: '平均响应时间', value: '1m 15s' },
      { testID: `${prefix}-b2`, label: '平均会话时长', value: '12m 05s' },
      { testID: `${prefix}-b3`, label: '平均人工接待时长', value: '1h 02m', help: '说明' },
    ]} />
  </>
)

mount(() => (
  <View class="flex-1 p-4 gap-6 bg-background">
    <View style={{ width: 960 }}><StatCardGroup testID="wide">{cards('wide')}</StatCardGroup></View>
    <View style={{ width: 420 }}><StatCardGroup testID="narrow">{cards('narrow')}</StatCardGroup></View>
    <View style={{ width: 960 }}><StatCardGroup testID="joined" joined>{cards('joined')}</StatCardGroup></View>
  </View>
))
