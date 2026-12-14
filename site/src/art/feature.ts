// One timeline for the chart, the progress ring and the hourly backlog.
function mountFeature(stage: HTMLElement) {
  const plot = stage.querySelector<SVGSVGElement>('.volume-plot')!
  const points: { x: number; y: number; value: number; hour: string; rate: number; solved: number }[] = JSON.parse(plot.dataset.points!)
  const point = plot.querySelector('.plot-point')!
  const readout = point.querySelector('.plot-readout')!
  const [time, count] = readout.querySelectorAll('text')
  const volume = stage.querySelector('[data-volume]')!
  const hourLabel = stage.querySelector('[data-hour]')!
  const ratio = stage.querySelector('[data-ratio]')!
  const ring = stage.querySelector('.feature-rate circle:last-child')!
  const percent = stage.querySelector('.feature-rate text')!
  const bars = stage.querySelectorAll('.insight-bars i')
  const pending = stage.querySelector('.insight-value b')!
  const button = stage.querySelector<HTMLButtonElement>('.feature-play')!
  let current = Number(plot.getAttribute('aria-valuenow'))
  let direction = 1
  let timer: number | undefined

  function select(index: number) {
    const next = Math.max(0, Math.min(points.length - 1, index))
    if (current === next) return
    bars[current]!.removeAttribute('data-active')
    current = next
    bars[current]!.setAttribute('data-active', '')
    const { x, y, hour, value, rate, solved } = points[current]!
    point.setAttribute('transform', `translate(${x} ${y})`)
    point.querySelector('path')!.setAttribute('d', `M0 0V${163 - y}`)
    readout.setAttribute('transform', `translate(${Math.max(45, Math.min(395, x)) - x})`)
    time!.textContent = hourLabel.textContent = hour
    count!.textContent = volume.textContent = String(value)
    percent.textContent = rate + '%'
    ring.setAttribute('stroke-dasharray', rate + ' 100')
    ratio.textContent = `${solved} / ${value}`
    pending.textContent = String(value - solved)
    plot.setAttribute('aria-valuenow', String(current))
    plot.setAttribute('aria-valuetext', hour + ', ' + value)
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let enabled = !reduced.matches
  let visible = false
  let inspecting = false
  let release: number | undefined

  // Keep user intent separate from temporary suspension (scroll, search, scrub).
  function syncPlayback() {
    button.title = enabled ? button.dataset.pause! : button.dataset.play!
    button.setAttribute('aria-label', button.title)
    button.setAttribute('data-enabled', String(enabled))
    const playing = enabled && visible && !inspecting && !document.hidden && !document.querySelector('dialog[open]')
    if (playing === (timer !== undefined)) return
    stage.toggleAttribute('data-playing', playing)
    if (!playing) {
      clearInterval(timer)
      timer = undefined
      return
    }
    timer = window.setInterval(() => {
      if (current === points.length - 1) direction = -1
      if (current === 0) direction = 1
      select(current + direction)
    }, 540)
  }
  function resume() {
    clearTimeout(release)
    inspecting = false
    syncPlayback()
  }
  function scrub(event: PointerEvent) {
    if (event.type === 'pointerdown') event.preventDefault()
    inspecting = true
    syncPlayback()
    const bounds = plot.getBoundingClientRect()
    select(Math.round((event.clientX - bounds.left) / bounds.width * (points.length - 1)))
    clearTimeout(release)
    if (!event.buttons) release = window.setTimeout(resume, 2400)
  }
  plot.addEventListener('pointerdown', scrub)
  plot.addEventListener('pointermove', scrub)
  plot.addEventListener('pointerup', () => { release = window.setTimeout(resume, 2400) })
  plot.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse') resume() })
  plot.addEventListener('pointercancel', resume)
  plot.addEventListener('focus', () => {
    clearTimeout(release)
    inspecting = true
    syncPlayback()
  })
  plot.addEventListener('blur', resume)
  plot.addEventListener('keydown', event => {
    const actions: Record<string, number> = {
      ArrowRight: current + 1, ArrowUp: current + 1, ArrowLeft: current - 1, ArrowDown: current - 1,
      Home: 0, End: points.length - 1,
    }
    if (!Object.hasOwn(actions, event.key)) return
    event.preventDefault()
    enabled = false
    syncPlayback()
    select(actions[event.key]!)
  })
  button.addEventListener('click', () => {
    enabled = !enabled
    resume()
  })
  reduced.addEventListener('change', () => {
    if (reduced.matches) enabled = false
    syncPlayback()
  })
  new IntersectionObserver(([entry]) => {
    visible = entry!.intersectionRatio >= .35
    syncPlayback()
  }, { threshold: [.35] }).observe(stage)
  document.addEventListener('visibilitychange', syncPlayback)
  const dialogs = new MutationObserver(syncPlayback)
  for (const dialog of document.querySelectorAll('dialog')) dialogs.observe(dialog, { attributes: true, attributeFilter: ['open'] })
  syncPlayback()

  // Changes here are local to this scene. An explicit header change restores
  // the corresponding site preference without disturbing the other settings.
  const root = document.documentElement
  const dock = stage.querySelector<HTMLElement>('.feature-dock')!
  const controls = dock.querySelectorAll<HTMLButtonElement>('button:not(.feature-play)')
  function syncDock() {
    for (const control of controls) {
      const { color, scheme, shape } = control.dataset
      const active = color ? color === stage.dataset.palette : scheme ? scheme === stage.dataset.theme : shape === stage.dataset.shape
      control.setAttribute('aria-pressed', String(active))
    }
  }
  function followSite(attrs: string[]) {
    if (attrs.includes('data-palette')) stage.dataset.palette = root.dataset.palette ?? 'whale'
    if (attrs.includes('data-theme')) stage.dataset.theme = root.dataset.theme ?? 'dark'
    syncDock()
  }
  const attrs = ['data-theme', 'data-palette']
  followSite(attrs)
  new MutationObserver(records => followSite(records.map(item => item.attributeName!)))
    .observe(root, { attributes: true, attributeFilter: attrs })
  for (const control of controls) control.addEventListener('click', () => {
    const { color, scheme, shape } = control.dataset
    if (color) stage.dataset.palette = color
    if (scheme) stage.dataset.theme = scheme
    if (shape) stage.dataset.shape = shape
    syncDock()
  })
  dock.hidden = false
}

const feature = document.querySelector<HTMLElement>('.feature-stage')
if (feature) mountFeature(feature)
