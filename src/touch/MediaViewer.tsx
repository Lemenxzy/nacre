import { Image, Overlay, Scroll, Text, Video, View, cleanup, createAnimatedValue, createMotion, effect, safeArea, signal, untracked, windowSize } from 'nsh'
import type { AnimatedValue, PanEvent, ScrollRef } from 'nsh'
import { AlertDialog, Carousel, CarouselContent, CarouselItem } from 'nsh/base'
import { IconButton } from '../IconButton'
import { holdPopup } from '../menu'
import { MOTION, Presence, springTo } from '../motion'
import type { Leave } from '../motion'
import { TEXT_SIZE } from '../textSize'
import { uiText } from '../../text'
import { videoSrc } from '../MediaViewer'
import type { MediaViewerItem, MediaViewerProps } from '../MediaViewer'

const ZOOM_MAX = 4
/** 双击放大到的倍数（微信约 2.5 倍，以点按处为中心） */
const ZOOM_DOUBLE_TAP = 2.5
/** 两次点按间隔在这之内算双击；单击要等过了这段才关，免得双击的第一下就把看图层关掉 */
const DOUBLE_TAP_MS = 260
/** 下拉关闭：松手时按位置 + 0.2s 惯性投影，越过这段距离就关，否则弹回 */
const DISMISS_DISTANCE = 120
const FLING_PROJECTION = 0.2

/** 长按图片：actions 排成系统底部操作表，末尾一个取消（微信长按图片的样子） */
async function showActions(viewer: MediaViewerProps, item: MediaViewerItem): Promise<void> {
  const actions = viewer.actions ?? []
  if (!actions.length) return
  try {
    const result = await AlertDialog.show({
      title: null,
      presentation: 'actionSheet',
      actions: [...actions.map((a) => ({ id: a.key, label: a.label })), { id: 'cancel', label: uiText('ui.common.cancel'), role: 'cancel' as const }],
    })
    actions.find((a) => a.key === result.action)?.onSelect(item)
  } catch {
    // 系统拒绝弹出（已有弹窗在前）：当作取消
  }
}

/**
 * 一页图片：铺满屏幕、等比放进去；双指缩放、双击在点按处放大 / 还原，放大后可拖着看；单击关闭；长按弹操作表。
 * 翻到别的页时还原缩放（微信同样）。
 */
function ImagePage(props: {
  viewer: MediaViewerProps
  item: MediaViewerItem
  page: number
  active: boolean
  width: number
  height: number
  onZoomed: (zoomed: boolean) => void
  /** 下拉关闭的拖动量：绑在缩放层里面的图上（手指落在最里层，祖先上的 pan 收不到），放大时不绑 */
  dragY: AnimatedValue
  onDragEnd: (e: PanEvent) => void
}) {
  let scroll: ScrollRef | null = null
  const zoomed = signal(false)
  let lastTap = 0
  let tapTimer: ReturnType<typeof setTimeout> | undefined
  cleanup(() => clearTimeout(tapTimer))
  effect(() => {
    if (props.active) return
    untracked(() => {
      if (!zoomed()) return
      scroll?.zoomTo({ scale: 1, animated: false })
      zoomed.set(false)
    })
  })
  effect(() => {
    const z = zoomed()
    if (untracked(() => props.active)) untracked(() => props.onZoomed(z))
  })
  const onTap = (x: number, y: number) => {
    const now = Date.now()
    if (now - lastTap < DOUBLE_TAP_MS) {
      lastTap = 0
      clearTimeout(tapTimer)
      if (untracked(zoomed)) scroll?.zoomTo({ scale: 1, animated: true })
      else scroll?.zoomTo({ scale: ZOOM_DOUBLE_TAP, x, y, animated: true })
      return
    }
    lastTap = now
    clearTimeout(tapTimer)
    tapTimer = setTimeout(() => props.viewer.onClose(), DOUBLE_TAP_MS)
  }
  return (
    <Scroll
      testID="viewer-zoom"
      ref={(node) => {
        scroll = node
      }}
      class="flex-1"
      minimumZoomScale={1}
      maximumZoomScale={ZOOM_MAX}
      centerContent
      // 没放大时不回弹：竖向拖动交给外层的下拉关闭，不被这层滚动接走
      bounces={zoomed()}
      scrollbar={false}
      onScroll={(e) => zoomed.set(e.zoomScale > 1.01)}
    >
      {/* 整页是手势面（单击关、双击缩放、长按操作），不是按钮：读屏走 escape 动作关闭 */}
      <View
        testID={`viewer-image-${props.page}`}
        style={{ width: props.width, height: props.height }}
        accessibilityLabel={props.item.title || uiText('ui.media.image')}
        accessibilityActions={[{ name: 'escape', label: uiText('ui.common.close') }]}
        onAccessibilityAction={() => props.viewer.onClose()}
        pan={zoomed() ? undefined : { y: props.dragY }}
        panActivation={{ direction: 'down', activeOffsetY: 12 }}
        onPanStart={() => clearTimeout(tapTimer)}
        onPanEnd={(e) => props.onDragEnd(e)}
        onPress={(e) => onTap(e.position.x, e.position.y)}
        onLongPress={() => {
          clearTimeout(tapTimer)
          void showActions(props.viewer, props.item)
        }}
      >
        <Image src={props.item.src} class="flex-1" style={{ objectFit: 'contain' }} />
      </View>
    </Scroll>
  )
}

/** 一页视频：系统播放控件接点按，所以单击不关；关闭走左上角的钮或下拉 */
function VideoPage(props: { item: MediaViewerItem }) {
  return (
    <View class="flex-1 justify-center">
      <Video testID="viewer-video" src={videoSrc(props.item)} controls class="w-full h-full" style={{ objectFit: 'contain' }} />
    </View>
  )
}

function TouchLayer(props: { viewer: MediaViewerProps; leave: Leave }) {
  const v = props.viewer
  // 开着时背后的弹层不把这里的点按当成点外面
  cleanup(holdPopup())
  const fade = createMotion({ enter: MOTION.fadeIn })
  effect(() => {
    const leave = props.leave
    if (!leave.leaving()) return
    fade.play(MOTION.fadeOut).then(
      () => leave.done(),
      () => leave.done(),
    )
  })
  // 关闭动画期间 index 已是 null：停在最后一项上淡出
  let lastIndex = 0
  const index = () => {
    const i = v.index
    if (i !== null && i >= 0 && i < v.items.length) lastIndex = i
    return lastIndex
  }
  const count = () => v.items.length
  const current = () => v.items[index()]
  const width = () => windowSize().width
  const height = () => windowSize().height
  // 当前页是否放大着：放大时拖动是看图，不触发下拉关闭
  const zoomed = signal(false)
  effect(() => {
    index()
    untracked(() => zoomed.set(false))
  })

  // 下拉关闭：图跟着手指走、随距离缩小，黑底随之变透明；松手按距离与速度决定关闭还是弹回
  const dragY = createAnimatedValue(0)
  const dragShift = dragY.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolateLeft: 'clamp', extrapolateRight: 'extend' })
  const dragScale = () => dragY.interpolate({ inputRange: [0, height()], outputRange: [1, 0.5], extrapolate: 'clamp' })
  const backdropOpacity = () => dragY.interpolate({ inputRange: [0, height() / 2], outputRange: [1, 0], extrapolate: 'clamp' })

  const onDragEnd = (e: PanEvent) => {
    const projected = (e.value?.y ?? 0) + e.velocity.y * FLING_PROJECTION
    if (!e.cancelled && projected > DISMISS_DISTANCE) v.onClose()
    else springTo(dragY, 0, 'glide')
  }

  return (
    <Overlay onCancel={() => v.onClose()} class="inset-0">
      <View testID="media-viewer" accessibilityLabel={uiText('ui.media.viewer')} class="absolute inset-0" style={fade.style}>
        <View class="absolute inset-0 bg-media-backdrop" style={{ opacity: backdropOpacity() }} />
        <View
          testID="viewer-drag"
          class="flex-1"
          style={{ translate: [0, dragShift], scale: dragScale() }}
        >
          {/* 翻页用 nsh/base 的 Carousel（原生分页滚动，停稳后报 onChange）；放大的图先在自己的缩放层里拖到边，再交给它翻页（同 iOS 照片） */}
          <Carousel testID="viewer-pager" index={index()} onChange={(e) => v.onIndexChange(e.index)} accessibilityLabel={uiText('ui.media.viewer')} class="flex-1">
            <CarouselContent class="flex-1">
              <Each of={[...v.items]} key={(media) => media.key}>
                {(media, i) => (
                  <CarouselItem class="w-full h-full">
                    <If when={media().kind === 'image'} else={<VideoPage item={media()} />}>
                      <ImagePage viewer={v} item={media()} page={i()} active={i() === index()} width={width()} height={height()} onZoomed={(z) => zoomed.set(z)} dragY={dragY} onDragEnd={onDragEnd} />
                    </If>
                  </CarouselItem>
                )}
              </Each>
            </CarouselContent>
          </Carousel>
        </View>
        {/* 多张时底部一行「2/5」；视频页左上角给关闭钮（播放控件吃掉了单击） */}
        <If when={count() > 1}>
          <View class="absolute left-0 right-0 items-center" style={{ bottom: safeArea().bottom + 12, pointerEvents: 'none', opacity: backdropOpacity() }}>
            <Text testID="viewer-count" class={`${TEXT_SIZE.small} text-media-foreground tabular-nums`}>{`${index() + 1}/${count()}`}</Text>
          </View>
        </If>
        <If when={current()?.kind === 'video'}>
          <View class="absolute left-2" style={{ top: safeArea().top + 4 }}>
            <IconButton testID="viewer-close" icon="close" label={uiText('ui.common.close')} iconColor="media-foreground" size="md" onPress={() => v.onClose()} />
          </View>
        </If>
      </View>
    </Overlay>
  )
}

/** MediaViewer 的手机实现（入口在 MediaViewer.tsx 分流）：黑底全屏，微信的看图交互 */
export function TouchMediaViewer(props: MediaViewerProps) {
  return <Presence when={props.index !== null && props.items.length > 0}>{(_, leave) => <TouchLayer viewer={props} leave={leave} />}</Presence>
}
