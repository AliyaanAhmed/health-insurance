/** Print the actual preview document using the browser's PDF destination. */
export function printProposal() {
  const source = document.querySelector('.proposal-document')
  if (!source) return false
  const frame = document.createElement('iframe')
  frame.title = 'Printable insurance proposal'
  frame.setAttribute('aria-hidden', 'true')
  frame.style.cssText = 'position:fixed;left:-10000px;top:0;width:210mm;height:297mm;border:0'
  document.body.appendChild(frame)
  const target = frame.contentDocument
  const view = frame.contentWindow
  if (!target || !view) {
    frame.remove()
    return false
  }
  target.open()
  target.write(
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Insurance proposal</title></head><body></body></html>',
  )
  target.close()
  const theme = getComputedStyle(source)
  for (const token of [
    '--font-body',
    '--font-heading',
    '--health-muted',
    '--health-ink',
    '--health-body',
    '--health-primary',
    '--health-border',
    '--health-primary-soft',
    '--health-surface-subtle',
    '--health-canvas',
  ]) {
    const value = theme.getPropertyValue(token)
    if (value) target.documentElement.style.setProperty(token, value)
  }
  const stylesReady = Array.from(
    document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]'),
  ).map(
    (link) =>
      new Promise<void>((resolve) => {
        const copy = target.createElement('link')
        copy.rel = 'stylesheet'
        copy.href = link.href
        copy.onload = () => resolve()
        copy.onerror = () => resolve()
        target.head.appendChild(copy)
      }),
  )
  target.body.appendChild(target.importNode(source, true))
  target.querySelectorAll<HTMLElement>('.proposal-sheet').forEach((sheet) => {
    sheet.hidden = false
  })
  view.addEventListener('afterprint', () => frame.remove(), { once: true })
  void Promise.all(stylesReady)
    .then(() => target.fonts.ready)
    .then(() => {
      view.focus()
      view.print()
    })
  return true
}
