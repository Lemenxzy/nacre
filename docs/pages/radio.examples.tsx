import { Text, View, signal } from 'nsh'
import { RadioGroup, RadioMark, RadioRow, TEXT_SIZE, TOUCH } from 'nacre'
import { tx } from '../i18n'

export function RadioUsage() {
  const notify = signal<'yes' | 'no'>('yes')
  return (
    <RadioGroup direction="row" accessibilityLabel={tx('是否通知客户', 'Notify the customer', '顧客に通知するか', '是否通知客戶')}>
      <RadioRow inline label={tx('是', 'Yes', 'はい', '是')} checked={notify() === 'yes'} onSelect={() => notify.set('yes')} />
      <RadioRow inline label={tx('否', 'No', 'いいえ', '否')} checked={notify() === 'no'} onSelect={() => notify.set('no')} />
    </RadioGroup>
  )
}

export function RadioRows() {
  const mode = signal<'auto' | 'agent' | 'leader'>('agent')
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-[260px] max-w-full rounded-lg border border-border p-1'}`}>
      <RadioGroup accessibilityLabel={tx('分配方式', 'Assignment method', '割り当て方法', '分配方式')}>
        <RadioRow label={tx('自动分配', 'Auto-assign', '自動割り当て', '自動分配')} checked={mode() === 'auto'} onSelect={() => mode.set('auto')} />
        <RadioRow label={tx('指定坐席', 'Specific agent', 'エージェントを指定', '指定坐席')} checked={mode() === 'agent'} onSelect={() => mode.set('agent')} />
        <RadioRow label={tx('转给主管（无权限）', 'Transfer to supervisor (no permission)', 'スーパーバイザーに転送（権限なし）', '轉給主管（無權限）')} checked={mode() === 'leader'} onSelect={() => mode.set('leader')} disabled />
      </RadioGroup>
    </View>
  )
}

export function RadioWithDescription() {
  const reply = signal<'now' | 'queue'>('now')
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-[300px] max-w-full'}`}>
      <RadioGroup accessibilityLabel={tx('新会话接入', 'New chat intake', '新規会話の受付', '新會話接入')}>
        <RadioRow label={tx('立即接入', 'Accept now', 'すぐに受付', '立即接入')} checked={reply() === 'now'} onSelect={() => reply.set('now')}>
          <Text class={`${TOUCH ? TEXT_SIZE.body : TEXT_SIZE.small} text-foreground`}>{tx('立即接入', 'Accept now', 'すぐに受付', '立即接入')}</Text>
          <Text class={`${TOUCH ? TEXT_SIZE.small : TEXT_SIZE.caption} text-muted-foreground`}>{tx('有空闲坐席时直接分配', 'Assign directly when an agent is free', '空いているエージェントがいれば直接割り当て', '有空閒坐席時直接分配')}</Text>
        </RadioRow>
        <RadioRow label={tx('进入排队', 'Queue', 'キューに入れる', '進入排隊')} checked={reply() === 'queue'} onSelect={() => reply.set('queue')}>
          <Text class={`${TOUCH ? TEXT_SIZE.body : TEXT_SIZE.small} text-foreground`}>{tx('进入排队', 'Queue', 'キューに入れる', '進入排隊')}</Text>
          <Text class={`${TOUCH ? TEXT_SIZE.small : TEXT_SIZE.caption} text-muted-foreground`}>{tx('按优先级排队，超时转留言', 'Queue by priority; turn into a message on timeout', '優先度順に待機し、タイムアウトしたら伝言に切り替え', '按優先級排隊，逾時轉留言')}</Text>
        </RadioRow>
      </RadioGroup>
    </View>
  )
}

export function RadioMarkOnly() {
  return (
    <View class="flex-row items-center gap-3">
      <RadioMark checked />
      <RadioMark checked={false} />
    </View>
  )
}
