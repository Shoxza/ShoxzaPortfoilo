/**
 * Arms the easter eggs (client/eggs.ts) without loading them: the module is fetched when the
 * pointer first goes over an egg, and set up on the first click, which is then replayed (as an
 * egg-replay event, so the egg's other click handlers, like the ticket flip, don't run twice) so it
 * counts: the hyphen and Red Bull need three, the League and Thunder eggs five.
 */
export function armEggs(doc: Document, opts: { reduced: boolean }): void {
  const hooks = doc.querySelectorAll<HTMLElement>('[data-egg]')
  if (!hooks.length) return
  let load: Promise<typeof import('./eggs')> | undefined
  const fetchEggs = () => (load ??= import('./eggs'))
  const first = (e: Event) => {
    // currentTarget is cleared once the event is done, so keep the egg that was clicked.
    const egg = e.currentTarget as HTMLElement
    hooks.forEach(h => {
      h.removeEventListener('pointerover', fetchEggs)
      h.removeEventListener('click', first)
    })
    void fetchEggs().then(m => {
      m.initEggs(doc, opts)
      egg.dispatchEvent(new Event(m.REPLAY))
    })
  }
  hooks.forEach(h => {
    h.addEventListener('pointerover', fetchEggs, { once: true })
    h.addEventListener('click', first)
  })
}
