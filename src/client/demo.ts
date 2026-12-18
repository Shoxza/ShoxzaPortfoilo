/**
 * Live demo windows (markup from render/feed.ts). Nothing loads until asked: "Run the live demo"
 * swaps the poster for the real site, drawn at its desktop size and scaled down to the window.
 * On a phone the button stays a plain link.
 */
export function initDemo(root: Document | Element, opts: { inline: () => boolean } = { inline: () => true }): void {
  root.querySelectorAll<HTMLElement>('.demo[data-demo]').forEach(demo => {
    const screen = demo.querySelector<HTMLElement>('.demo-screen')
    const play = demo.querySelector<HTMLAnchorElement>('.demo-play')
    if (!screen || !play) return
    play.addEventListener('click', e => {
      // Too small to read scaled down: let the link open the demo, which has a phone layout.
      if (!opts.inline()) return
      e.preventDefault()
      const w = Number(demo.dataset.w)
      const h = Number(demo.dataset.h)
      const frame = document.createElement('iframe')
      frame.src = demo.dataset.demo ?? ''
      frame.title = demo.dataset.title ?? 'Live demo'
      frame.width = String(w)
      frame.height = String(h)
      frame.setAttribute('sandbox', 'allow-scripts allow-same-origin')
      frame.setAttribute('referrerpolicy', 'no-referrer')
      const fit = () => {
        frame.style.transform = `scale(${screen.clientWidth / w})`
      }
      screen.replaceChildren(frame)
      demo.classList.add('is-live')
      fit()
      if (typeof ResizeObserver !== 'undefined') new ResizeObserver(fit).observe(screen)
      frame.focus()
    })
  })
}
