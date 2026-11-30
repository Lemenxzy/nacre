import { Text, View } from 'nsh'
import { Tag, Timeline, TEXT_SIZE } from 'nacre'
import { tx } from '../i18n'

export function TimelineUsage() {
  return (
    <View class="w-[320px] max-w-full">
      <Timeline
        testID="timeline-usage"
        items={[
          {
            id: '3',
            time: '2026-11-05 14:20',
            marker: 'strong',
            content: tx('林嘉怡 将工单标记为已完结', 'Jiayi Lin marked the ticket as finished', 'リン・ジアイー がチケットを完了にしました', '林嘉怡 將工單標記為已完結'),
            testID: 'timeline-usage-first',
          },
          { id: '2', time: '2026-11-05 10:02', marker: 'subtle', content: tx('陈思远 接手处理', 'Siyuan Chen took over', 'チェン・スーユエン が担当を引き継ぎました', '陳思遠 接手處理') },
          { id: '1', time: '2026-11-04 18:45', marker: 'subtle', content: tx('客户创建工单', 'Customer created the ticket', 'お客様がチケットを作成しました', '客戶創建工單'), testID: 'timeline-usage-last' },
        ]}
      />
    </View>
  )
}

export function TimelineCurrent() {
  return (
    <View class="w-[320px] max-w-full">
      <Timeline
        testID="timeline-current"
        size="md"
        items={[
          { id: 'ivr', marker: 'default', content: tx('进入 IVR', 'Entered IVR', 'IVR に入りました', '進入 IVR') },
          { id: 'queue', marker: 'muted', content: tx('排队 · 32 秒', 'Queued · 32s', '待機 · 32 秒', '排隊 · 32 秒') },
          {
            id: 'talk',
            marker: 'success',
            current: true,
            testID: 'timeline-current-node',
            content: (
              <View class="flex-row items-baseline gap-1.5">
                <Text class={`${TEXT_SIZE.small} text-foreground`}>{tx('通话中', 'On call', '通話中', '通話中')}</Text>
                <Text class={`${TEXT_SIZE.caption} text-success-text`}>{tx('当前', 'Current', '現在', '當前')}</Text>
              </View>
            ),
          },
        ]}
      />
    </View>
  )
}

export function TimelineRich() {
  return (
    <View class="w-[280px] max-w-full">
      <Timeline
        testID="timeline-rich"
        items={[
          {
            id: 'b',
            time: '2026-11-05 09:30',
            marker: 'warning',
            testID: 'timeline-rich-long',
            content: (
              <View class="gap-0.5">
                <Text class={`${TEXT_SIZE.small} text-foreground`}>
                  {tx(
                    '工单被退回：处理结论缺少客户确认的截图，请补充后重新提交。',
                    'Ticket returned: the resolution lacks a screenshot of the customer’s confirmation. Add it and resubmit.',
                    'チケットが差し戻されました：処理結果にお客様の確認スクリーンショットがありません。追加して再提出してください。',
                    '工單被退回：處理結論缺少客戶確認的截圖，請補充後重新提交。',
                  )}
                </Text>
                <View class="flex-row items-center gap-1.5">
                  <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>{tx('王敏', 'Min Wang', 'ワン・ミン', '王敏')}</Text>
                  <Tag label={tx('质检', 'QA', '品質管理', '質檢')} />
                </View>
              </View>
            ),
          },
          { id: 'a', time: '2026-11-04 16:12', marker: 'subtle', content: tx('提交处理结论', 'Resolution submitted', '処理結果を提出しました', '提交處理結論') },
        ]}
      />
    </View>
  )
}
