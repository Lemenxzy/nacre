function inSiteFrame() {
  if (window.parent === window) return false
  try { return parent.location.origin === location.origin }
  catch { return false }
}

export function createHost(player) {
  const unsupported = (name) => { throw new Error(`Unsupported gallery host call: ${name}`) }
  if (typeof document === 'undefined') return { call: unsupported }
  const query = new URLSearchParams(location.search)
  const embedded = query.get('nacre') === '1' && inSiteFrame()
  if (embedded) {
    const touch = query.get('mode') === 'touch'
    player.options.idiom = touch ? 'phone' : 'desktop'
    // 站点把触控预览放进 iPhone 外框（402×874）时，给运行时 iPhone 17 Pro 的安全区：
    // 运行时从 .nsh-probe 的 env(safe-area-inset-*) 读安全区，iframe 里恒为 0，这里直接盖上状态栏 62、Home 指示条 34
    if (touch && query.get('device') === 'iphone') {
      const inset = document.createElement('style')
      inset.textContent = '.nsh-probe { padding: 62px 0 34px 0 !important; }'
      document.head.append(inset)
    }
    const params = document.createElement('script')
    params.id = 'nsh-params'
    params.type = 'application/json'
    params.textContent = JSON.stringify({
      component: query.get('component'), example: query.get('example'), sample: query.get('scene') === 'sample' || query.get('scene') === 'doc', doc: query.get('scene') === 'doc',
      lang: query.get('lang'), scheme: query.get('scheme'), palette: query.get('palette'),
      autofocus: query.get('autofocus') === '1',
    })
    document.head.append(params)
    window.addEventListener('message', (event) => {
      if (event.origin === location.origin && event.source === parent && event.data?.type === 'nacre.scheme') {
        player.hostEvent('nacre.scheme', event.data.scheme)
      }
      if (event.origin === location.origin && event.source === parent && event.data?.type === 'nacre.example') {
        player.hostEvent('nacre.example', event.data.example)
      }
      if (event.origin === location.origin && event.source === parent && event.data?.type === 'nacre.palette') {
        player.hostEvent('nacre.palette', event.data.palette)
      }
    })
  }
  return {
    call: unsupported,
    post(name, key) {
      if (embedded && (name === 'nacre.page' || name === 'nacre.ready' || name === 'nacre.palette' || name === 'nacre.doc')) parent.postMessage({ type: name, key }, location.origin)
    },
  }
}
