import { controlCompanions } from './content/docs/_style'

type Device = 'desktop' | 'touch'
type Overrides = Record<string, string>

export function tokenPanel(panel: HTMLElement, changed: () => void) {
  const fields = panel.querySelector<HTMLFieldSetElement>('fieldset')!
  const sliders = Array.from(fields.querySelectorAll('input'))
  const height = panel.querySelector<HTMLInputElement>('[name=control-h-sm]')!
  const reset = panel.querySelector<HTMLButtonElement>('.token-reset')!
  const code = panel.querySelector('pre')!
  const edits: Record<Device, Overrides> = { desktop: {}, touch: {} }
  let device: Device = 'desktop'
  let theme: Overrides = {}

  function render() {
    theme = {}
    for (const input of sliders) {
      input.value = edits[device][input.name] ?? input.dataset[device]!
      const value = input.valueAsNumber
      input.style.setProperty('--progress', ((value - +input.min) / (+input.max - +input.min)) * 100 + '%')
      const px = value + 'px'
      input.setAttribute('aria-valuetext', px)
      input.closest('label')!.querySelector('output')!.value = px
      theme[input.name] = px
    }
    Object.assign(theme, controlCompanions('sm', device === 'touch', parseInt(theme['r-control-sm']!), parseInt(theme['field-px-sm']!)))
    reset.disabled = sliders.every(input => input.value === input.dataset[device])
    const json = JSON.stringify({ cssVars: { theme } }, null, 2)
    const parts = json.split(/("[0-9]+px")/g)
    code.replaceChildren(...parts.map((part, i) => {
      if (i % 2 === 0) return part
      const token = document.createElement('span')
      token.textContent = part
      return token
    }))
  }

  render()
  fields.disabled = false
  for (const input of sliders) input.addEventListener('input', () => {
    edits[device][input.name] = input.value
    render()
    changed()
  })
  reset.addEventListener('click', () => {
    edits[device] = {}
    render()
    changed()
  })
  return {
    get theme() { return theme },
    setDevice(next: Device) {
      if (next === device) return
      device = next
      height.min = device === 'touch' ? '36' : '24'
      render()
    },
  }
}
