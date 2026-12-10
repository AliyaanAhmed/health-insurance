export function downloadText(e: string, t: string, r = 'text/csv') {
  try {
    const a = URL.createObjectURL(new Blob([t], { type: r }))
    const s = document.createElement('a')
    s.href = a
    s.download = e
    document.body.appendChild(s)
    s.click()
    s.remove()
    setTimeout(() => URL.revokeObjectURL(a), 1e3)
  } catch {}
}
export const encodeCsv = (e: readonly (readonly unknown[])[]) =>
  e.map((t) =>
    t
      .map((r) => {
        const a = String(r ?? '')
        return /[",\n]/.test(a) ? `"${a.replaceAll('"', '""')}"` : a
      })
      .join(','),
  ).join(`
`)
