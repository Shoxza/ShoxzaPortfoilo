interface ToolboxOptions {
  /** prefers-reduced-motion: drawers open and shut at once. */
  reduced?: boolean
}

const EASE = 'cubic-bezier(.2,.7,.1,1)'

/** The tray's height with its padding, so it can slide from or to nothing. */
function frames(el: HTMLElement) {
  const cs = getComputedStyle(el)
  const open = { height: `${el.getBoundingClientRect().height}px`, paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom }
  const shut = { height: '0px', paddingTop: '0px', paddingBottom: '0px' }
  return { open, shut }
}

/**
 * The toolbox drawers (native <details>) slide open and shut instead of snapping, in every browser.
 * Without JavaScript, or with reduced motion, they still open and close: just at once.
 */
export function initToolbox(root: Document, opts: ToolboxOptions = {}) {
  for (const d of root.querySelectorAll<HTMLDetailsElement>('#toolbox details.drawer')) {
    const summary = d.querySelector('summary')
    const tray = d.querySelector<HTMLElement>('.foam')
    if (!summary || !tray) continue
    let anim: Animation | null = null

    summary.addEventListener('click', e => {
      if (opts.reduced || typeof tray.animate !== 'function') return
      e.preventDefault()
      const wasClosing = d.classList.contains('closing')
      anim?.cancel()
      tray.style.overflow = 'clip'
      const tidy = () => {
        tray.style.removeProperty('overflow')
        anim = null
      }

      if (!d.open || wasClosing) {
        // Open: the tray slides out and the tools rise in (CSS staggers them).
        d.classList.remove('closing')
        d.open = true
        const { open, shut } = frames(tray)
        anim = tray.animate([shut, open], { duration: 420, easing: EASE })
        anim.addEventListener('finish', tidy)
        return
      }

      // Shut: the tools sink first, then the tray slides back in.
      d.classList.add('closing')
      const { open, shut } = frames(tray)
      const a = tray.animate([open, shut], { duration: 300, delay: 60, easing: 'cubic-bezier(.4,0,.2,1)' })
      anim = a
      let done = false
      const finish = () => {
        if (done || anim !== a) return
        done = true
        d.open = false
        d.classList.remove('closing')
        tidy()
      }
      a.addEventListener('finish', finish)
      // Animations don't tick in a hidden or paused view: shut it anyway.
      setTimeout(finish, 500)
    })
  }
}
