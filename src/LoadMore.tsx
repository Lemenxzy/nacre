import { uiText } from '../text'
import { Button } from './Button'
import { RetryRow } from './RetryRow'
import { TOUCH } from './textSize'

export type LoadMoreProps = {
  /** 按钮文字。缺省时显示当前语言的「加载更多」；要带剩余条数时传完整文字。 */
  label?: string
  /** 下一页正在加载：按钮转圈并禁用；失败行的重试按钮同样转圈。 */
  loading?: boolean
  /** 上一次加载失败：原位换成 RetryRow，重试仍调 onLoad。 */
  failed?: boolean
  /** 失败原因。缺省时显示「加载失败」。 */
  message?: string
  /** 用户点「加载更多」或「重试」时调用。 */
  onLoad: () => void
  /** 按钮的 testID；失败行用同一名称加 -failed，其重试按钮再加 -retry。 */
  testID?: string
}

/**
 * 列表末尾的「加载更多」：平时一个按钮，加载中转圈，失败原位换成 RetryRow，已加载的内容不动。
 * 桌面是居中的 ghost xs 按钮；触屏是撑满一行的 secondary md 按钮（拇指好点）。
 */
export function LoadMore(props: LoadMoreProps) {
  return (
    <If
      when={props.failed}
      else={
        <Button
          testID={props.testID}
          class={TOUCH ? 'self-stretch' : 'self-center'}
          size={TOUCH ? 'md' : 'xs'}
          variant={TOUCH ? 'secondary' : 'ghost'}
          loading={props.loading}
          onPress={() => props.onLoad()}
        >
          {props.label || uiText('ui.load_more.action')}
        </Button>
      }
    >
      <RetryRow testID={props.testID ? `${props.testID}-failed` : undefined} message={props.message} busy={props.loading} onRetry={() => props.onLoad()} />
    </If>
  )
}
