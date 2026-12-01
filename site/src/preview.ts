type Mode = 'desktop' | 'touch'
const validPage = (value: unknown): value is string => typeof value === 'string' && /^(?:category\/)?[a-z][a-z0-9-]*$/.test(value)

class NacrePreview extends HTMLElement {
  connectedCallback() {
    const en = this.dataset.lang === 'en'
    const sample = this.dataset.scene === 'sample'
    const doc = this.dataset.scene === 'doc'
    const slot = this.querySelector<HTMLElement>('.frame-slot')!
    const status = this.querySelector<HTMLElement>('.preview-status')!
    const run = this.querySelector<HTMLButtonElement>('.run')!
    const name = this.querySelector<HTMLElement>('[data-preview-name]')!
    const documentation = this.querySelector<HTMLAnchorElement>('.specimen-doc')
    const poster = this.querySelector<HTMLImageElement>('.poster-img')
    const choices = Array.from(this.closest('.home-lab')?.querySelectorAll<HTMLInputElement>('input[name=sample]') ?? [])
    const buttons = Array.from(this.querySelectorAll<HTMLButtonElement>('[data-mode]'))
    const phone = matchMedia('(pointer: coarse)').matches
    const scheme = () => document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
    const palette = () => document.documentElement.dataset.palette ?? 'whale'
    const read = () => {
      const query = new URLSearchParams(location.search)
      const requested = query.get('mode')
      const mode: Mode = requested === 'touch' || requested === 'desktop' ? requested : phone ? 'touch' : 'desktop'
      const key = query.get('component')
      return { mode, key: validPage(key) ? key : '' }
    }
    let { mode, key } = read()
    if (doc) key = validPage(this.dataset.component) ? this.dataset.component! : ''
    if (sample) key = choices.find((choice) => choice.value === new URLSearchParams(location.search).get('sample'))?.value ?? 'select'
    let frame: HTMLIFrameElement | undefined
    let ready = false
    let focusOnReady = false
    let timer = 0
    const caption = () => {
      if (key === 'select') return mode === 'touch' ? (en ? 'Touch · bottom sheet' : '触控 · 底部面板') : (en ? 'Desktop · anchored menu' : '桌面 · 锚定菜单')
      return name.textContent + ' · ' + (mode === 'touch' ? (en ? 'Touch' : '触控') : (en ? 'Desktop' : '桌面'))
    }
    const update = () => {
      this.dataset.device = mode
      for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.mode === mode))
      if (poster && key === 'select') poster.src = '/specimens/' + (en ? 'en' : 'zh') + '-' + mode + '-' + scheme() + '.webp'
      slot.setAttribute('aria-busy', String(!!frame && !ready))
      status.textContent = frame && !ready ? (en ? 'Loading…' : '正在加载…') : sample || (doc && frame) ? caption() : doc ? (en ? 'Runs the real component in your browser.' : '在浏览器里运行真实组件。') : (en ? 'Gallery ready' : '画廊已就绪')
    }
    const address = () => {
      if (doc) return
      const url = new URL(location.href)
      url.searchParams.set('mode', mode)
      if (sample) {
        url.searchParams.set('sample', key)
        history.replaceState(history.state, '', url)
        return
      }
      if (key) url.searchParams.set('component', key)
      else url.searchParams.delete('component')
      if (url.href !== location.href) history.pushState(null, '', url)
    }
    const failed = () => {
      clearTimeout(timer)
      frame?.remove()
      frame = undefined
      ready = false
      this.dataset.failed = 'true'
      this.dataset.running = String(key !== 'select' || !sample)
      slot.setAttribute('aria-busy', 'false')
      status.textContent = en ? 'Could not load the example.' : '示例加载失败。'
      run.textContent = en ? 'Retry' : '重试'
      run.removeAttribute('aria-disabled')
      run.hidden = false
    }
    const open = (transferFocus = false) => {
      clearTimeout(timer)
      const url = new URL('/runtime/', location.origin)
      url.search = new URLSearchParams({ nacre: '1', scene: this.dataset.scene!, mode, component: key, lang: this.dataset.lang!, scheme: scheme(), palette: palette(), ...(this.dataset.scene === 'gallery' ? { autofocus: '1' } : {}) }).toString()
      frame = document.createElement('iframe')
      frame.title = sample || doc ? (en ? 'Interactive ' + name.textContent : name.textContent + ' 交互示例') : (en ? 'Nacre gallery' : 'Nacre 组件画廊')
      frame.allow = 'clipboard-write'
      frame.src = url.href
      const pending = frame
      frame.addEventListener('error', () => { if (frame === pending && !ready) failed() }, { once: true })
      // 404 / 503 等错误页照样触发 load、不触发 error：同源时看页面里有没有 NSH 的启动清单，没有就立即进失败态，不等 15 秒超时
      frame.addEventListener('load', () => {
        if (frame !== pending || ready) return
        try { if (!pending.contentDocument?.getElementById('nsh-fetch')) failed() } catch { /* 跨源读不到时交给超时 */ }
      })
      ready = false
      focusOnReady = transferFocus
      this.dataset.failed = 'false'
      this.dataset.running = 'true'
      slot.replaceChildren(frame)
      run.hidden = !transferFocus
      // Keep keyboard focus on the initiating button until the player can receive it.
      run.setAttribute('aria-disabled', 'true')
      timer = window.setTimeout(failed, 15000)
      update()
    }
    for (const button of buttons) button.addEventListener('click', () => {
      const next = button.dataset.mode as Mode
      if (next === mode) return
      mode = next
      address()
      if (frame || this.dataset.failed === 'true') open()
      else update()
    })
    const showChoice = (choice: HTMLInputElement) => {
      choice.checked = true
      key = choice.value
      name.textContent = choice.dataset.name!
      if (documentation) documentation.href = choice.dataset.doc!
    }
    for (const choice of choices) {
      choice.addEventListener('change', () => {
        if (!choice.checked) return
        showChoice(choice)
        address()
        open()
      })
    }
    run.addEventListener('click', () => { if (!frame || ready) open(true) })
    window.addEventListener('message', (event) => {
      if (event.origin !== location.origin || !frame || event.source !== frame.contentWindow) return
      if (event.data?.type === 'nacre.ready') {
        clearTimeout(timer)
        ready = true
        update()
        // 整页画廊：页面上还没有别的焦点（刚打开、刚刷新）时把键盘交给画廊，直接按 ↑↓ 就能选组件
        if (this.dataset.scene === 'gallery' && (document.activeElement === document.body || document.activeElement === null)) frame.focus({ preventScroll: true })
        if (focusOnReady && document.activeElement === run) {
          const first = frame.contentDocument?.querySelector<HTMLElement>('[tabindex="0"]:not([aria-disabled="true"]),button:not([disabled])')
          if (first) first.focus({ preventScroll: true })
          else frame.focus({ preventScroll: true })
        }
        run.hidden = true
        run.removeAttribute('aria-disabled')
        if (!sample && key && key !== event.data.key)
          status.textContent = en ? 'This page is unavailable on this device. Showing the catalog.' : '此设备没有该页面，已打开画廊目录。'
      }
      if (event.data?.type === 'nacre.palette' && typeof event.data.key === 'string' && event.data.key !== palette()) {
        const known = document.querySelector<HTMLInputElement>(`.nacre-palette input[value="${CSS.escape(event.data.key)}"]`)
        if (known) {
          if (event.data.key === 'whale') delete document.documentElement.dataset.palette
          else document.documentElement.dataset.palette = event.data.key
          try { localStorage.setItem('nacre-palette', event.data.key) } catch {}
        }
      }
      if (!sample && event.data?.type === 'nacre.page' && validPage(event.data.key) && key !== event.data.key) {
        key = event.data.key
        address()
        update()
      }
    })
    window.addEventListener('popstate', () => {
      if (sample || doc) return
      const previous = read()
      mode = previous.mode
      key = previous.key
      open()
    })
    new MutationObserver(() => {
      frame?.contentWindow?.postMessage({ type: 'nacre.scheme', scheme: scheme() }, location.origin)
      frame?.contentWindow?.postMessage({ type: 'nacre.palette', palette: palette() }, location.origin)
      if (!frame && this.dataset.failed !== 'true') update()
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-palette'] })
    for (const button of buttons) button.disabled = false
    run.disabled = false
    const picker = this.closest('.home-lab')?.querySelector<HTMLFieldSetElement>('.sample-list')
    if (picker) picker.disabled = false
    const initialChoice = choices.find((choice) => choice.value === key)
    if (initialChoice) showChoice(initialChoice)
    if (sample && key === 'select') update()
    else if (doc) {
      update()
      // 组件页滚到预览时自动跑这个组件的用法示例（运行时首次下载后有缓存）；省流量模式下仍点「运行示例」
      const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true
      if (!saveData && key) {
        const seen = new IntersectionObserver((entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return
          seen.disconnect()
          if (!frame && this.dataset.failed !== 'true') open()
        }, { rootMargin: '200px' })
        seen.observe(this)
      }
    } else open()
  }
}
customElements.define('nacre-preview', NacrePreview)
