// 首页动效：珍珠母着色器、卡片聚光、滚动入场。
// 着色器的折叠循环改写自 React Bits 的 Iridescence（MIT，https://reactbits.dev/backgrounds/iridescence），
// 聚光卡参考同库 SpotlightCard。减少动态效果时只画一帧静态构图，没有 WebGL 时回落到 CSS 渐变。

const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const finePointer = matchMedia('(hover: hover) and (pointer: fine)')

const VERTEX = `attribute vec2 p; varying vec2 v; void main() { v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`
const FRAGMENT = `precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse; uniform vec3 uPointer; uniform float uLight; uniform vec3 uTint; uniform vec3 uBase;
varying vec2 v;
float hash(vec2 q) { q = fract(q * vec2(443.897, 441.423)); q += dot(q, q.yx + 19.19); return fract((q.x + q.y) * q.x); }
void main() {
  vec2 aspect = uRes / min(uRes.x, uRes.y);
  vec2 uv = (v * 2. - 1.) * aspect;
  float c = cos(.42), s = sin(.42);
  uv = mat2(c, -s, s, c) * uv / 1.25;
  uv += (uMouse - .5) * .16;
  float d = -uTime * .5, a = 0.;
  for (int i = 0; i < 9; i++) { float f = float(i); a += cos(f - d - a * uv.x); d += sin(uv.y * f + a); }
  d += uTime * .5;
  vec3 col = vec3(cos(uv * vec2(d, a)) * .6 + .4, cos(a + d) * .5 + .5);
  col = cos(col * cos(vec3(d, a, 2.5)) * .5 + .5);
  float luma = dot(col, vec3(.2126, .7152, .0722));
  // 品牌色只给偏色，不给亮度：归一到等亮后限幅，青、琥珀这类亮色不至于把整屏点亮
  vec3 tint = clamp(uTint / max(.001, dot(uTint, vec3(.2126, .7152, .0722))), 0., 1.8);
  vec3 pearl = mix(vec3(luma), col, .62) * mix(vec3(1.), tint, .4);
  vec2 tp = (v - uPointer.xy) * aspect;
  pearl += pearl * uPointer.z * .55 * exp(-dot(tp, tp) / .08);
  vec3 dark = pow(pearl, vec3(1.7)) * mix(vec3(1.), tint, .3) * .72;
  vec3 light = mix(uBase, pearl, .38);
  col = mix(dark, light, uLight);
  col += (hash(gl_FragCoord.xy) - .5) * .035;
  gl_FragColor = vec4(clamp(col, 0., 1.), 1.);
}`

function shader(stage: HTMLElement, canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: true })
  if (!gl) { stage.dataset.shader = 'none'; return }
  const program = gl.createProgram()!
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const part = gl.createShader(type)!
    gl.shaderSource(part, source)
    gl.compileShader(part)
    if (!gl.getShaderParameter(part, gl.COMPILE_STATUS)) { stage.dataset.shader = 'none'; return }
    gl.attachShader(program, part)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { stage.dataset.shader = 'none'; return }
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const position = gl.getAttribLocation(program, 'p')
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
  const u = (name: string) => gl.getUniformLocation(program, name)
  const uRes = u('uRes'), uTime = u('uTime'), uMouse = u('uMouse'), uPointer = u('uPointer'), uLight = u('uLight'), uTint = u('uTint'), uBase = u('uBase')
  // 色调取自组件库 token：--n-brand 定虹彩的偏色，浅色底取 --n-background
  const probe = document.createElement('span')
  probe.style.display = 'none'
  stage.append(probe)
  const rgb = (variable: string): number[] => {
    probe.style.color = `var(${variable})`
    const parts = getComputedStyle(probe).color.match(/[\d.]+/g)?.map(Number) ?? [255, 255, 255]
    return parts.slice(0, 3).map((value) => value / 255)
  }
  let tint = rgb('--n-brand'), tintTarget = tint
  let base = rgb('--n-background'), baseTarget = base

  const mouse = { x: .5, y: .5, tx: .5, ty: .5, glow: 0, target: 0 }
  let light = document.documentElement.dataset.theme === 'light' ? 1 : 0
  let lightTarget = light
  let time = 8
  let last = 0
  let frame = 0
  let visible = true
  // 没有硬件加速（虚拟机、CI、老电脑）时 WebGL 走软件渲染，每帧都很慢，主线程没有空闲：
  // Starlight 要等 requestIdleCallback 才加载搜索界面，结果搜索弹窗一直是空的。
  // 所以：空闲后才开始动画，最多 30 帧/秒留出空闲，帧间隔持续过长就停在静态画面。
  let started = false
  let slow = false
  let lastDraw = 0
  const intervals: number[] = []

  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 1.5)
    const width = Math.max(1, Math.round(canvas.clientWidth * ratio * .6))
    const height = Math.max(1, Math.round(canvas.clientHeight * ratio * .6))
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height }
    gl!.viewport(0, 0, width, height)
  }
  function draw() {
    resize()
    gl!.uniform2f(uRes, canvas.width, canvas.height)
    gl!.uniform1f(uTime, time)
    gl!.uniform2f(uMouse, mouse.x, mouse.y)
    gl!.uniform3f(uPointer, mouse.x, mouse.y, mouse.glow)
    gl!.uniform1f(uLight, light)
    gl!.uniform3fv(uTint, tint)
    gl!.uniform3fv(uBase, base)
    gl!.drawArrays(gl!.TRIANGLES, 0, 3)
  }
  function tick(now: number) {
    frame = 0
    if (lastDraw && now - lastDraw < 30) { schedule(); return }
    if (lastDraw) {
      intervals.push(now - lastDraw)
      if (intervals.length > 40) intervals.shift()
      if (intervals.length === 40 && [...intervals].sort((a, b) => a - b)[20]! > 60) { slow = true; stage.dataset.shaderSlow = '' }
    }
    lastDraw = now
    const dt = last ? Math.min(.05, (now - last) / 1000) : 0
    last = now
    time += dt * .38
    const k = 1 - Math.pow(.002, dt)
    mouse.x += (mouse.tx - mouse.x) * k
    mouse.y += (mouse.ty - mouse.y) * k
    mouse.glow += (mouse.target - mouse.glow) * k
    light += (lightTarget - light) * Math.min(1, k * 1.6)
    tint = tint.map((value, index) => value + (tintTarget[index]! - value) * Math.min(1, k * 1.6))
    base = base.map((value, index) => value + (baseTarget[index]! - value) * Math.min(1, k * 1.6))
    draw()
    schedule()
  }
  function animating() { return started && !slow && !reduce.matches && visible && !document.hidden && !document.body.hasAttribute('data-search-modal-open') }
  function schedule() {
    if (frame) return
    if (animating()) frame = requestAnimationFrame(tick)
    else { last = 0; lastDraw = 0; light = lightTarget; tint = tintTarget; base = baseTarget; draw() }
    stage.dataset.shader = animating() ? 'running' : 'still'
  }

  stage.addEventListener('pointermove', (event) => {
    if (!finePointer.matches || reduce.matches || event.pointerType === 'touch') return
    const box = canvas.getBoundingClientRect()
    mouse.tx = (event.clientX - box.left) / box.width
    mouse.ty = 1 - (event.clientY - box.top) / box.height
    mouse.target = 1
  })
  stage.addEventListener('pointerleave', () => { mouse.target = 0; mouse.tx = mouse.ty = .5 })
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule() }).observe(stage)
  new MutationObserver(() => {
    lightTarget = document.documentElement.dataset.theme === 'light' ? 1 : 0
    tintTarget = rgb('--n-brand')
    baseTarget = rgb('--n-background')
    schedule()
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-palette'] })
  new ResizeObserver(() => { if (!frame) draw() }).observe(canvas)
  reduce.addEventListener('change', schedule)
  document.addEventListener('visibilitychange', schedule)
  // 搜索弹窗开着时停下，关掉再继续
  new MutationObserver(schedule).observe(document.body, { attributes: true, attributeFilter: ['data-search-modal-open'] })
  const onIdle = window.requestIdleCallback ?? ((callback: () => void) => window.setTimeout(callback, 200))
  onIdle(() => { started = true; schedule() }, { timeout: 2500 })
  schedule()
  stage.dataset.shader === 'none' || stage.classList.add('has-shader')
}

function spotlight() {
  for (const card of document.querySelectorAll<HTMLElement>('[data-spot]')) {
    card.addEventListener('pointermove', (event) => {
      if (!finePointer.matches || event.pointerType === 'touch') return
      const box = card.getBoundingClientRect()
      card.style.setProperty('--mx', event.clientX - box.left + 'px')
      card.style.setProperty('--my', event.clientY - box.top + 'px')
    })
  }
}

function reveal() {
  const items = document.querySelectorAll<HTMLElement>('.nacre-home [data-reveal]')
  if (reduce.matches || !('IntersectionObserver' in window)) return
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add('is-in')
      observer.unobserve(entry.target)
    }
  }, { rootMargin: '0px 0px -8% 0px' })
  document.documentElement.classList.add('nacre-reveal')
  items.forEach((item, index) => {
    item.style.setProperty('--i', String(index % 6))
    observer.observe(item)
  })
}

const stage = document.querySelector<HTMLElement>('.nacre-hero')
const canvas = stage?.querySelector<HTMLCanvasElement>('.hero-shader')
if (stage && canvas) shader(stage, canvas)
spotlight()
reveal()
