function stylePhonePreview() {
  const style = document.createElement('style')
  style.textContent = `
    @media (min-width: 640px) {
      body:has([data-testid="touch-gallery"]) {
        background: color-mix(in srgb, Canvas 94%, CanvasText);
      }
      #app:has([data-testid="touch-gallery"]) {
        width: 390px;
        height: min(844px, calc(100dvh - 32px));
        inset: 0;
        margin: auto;
        outline: 1px solid color-mix(in srgb, CanvasText 18%, transparent);
        border-radius: 20px;
        overflow: hidden;
        transform: translateZ(0);
      }
    }
  `
  document.head.append(style)
}

export function createHost() {
  if (typeof document !== 'undefined') stylePhonePreview()
  return {
    call(name) { throw new Error(`Unsupported gallery host call: ${name}`) },
  }
}
