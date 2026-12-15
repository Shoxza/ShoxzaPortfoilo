/**
 * Smooth, eased scrolling for in-page links marked data-glide (the hero's "See projects" button
 * and the scroll cue). Native smooth scrolling has no say over speed or easing and differs per
 * browser; this one accelerates gently, cruises, and brakes into the target, takes longer for
 * longer distances (within limits), and stops the moment the reader scrolls themselves.
 * Without JavaScript, or with reduced motion, the plain #anchor jump still works.
 */

/** Ease in-out (cubic): pulls away gently, full speed mid-way, brakes into the target. */
export function glideEase(t: number): number {
  if (t <= 0) return 0
  if (t >= 1) return 1
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

/** Duration in ms for a distance in px: 650 ms for a short hop up to 1200 ms for a long run. */
export function glideDuration(distance: number): number {
  return Math.round(Math.min(1200, Math.max(650, 450 + Math.abs(distance) * 0.45)))
}

interface GlideOpts {
  reduced: boolean
}

export function initGlide(doc: Document, opts: GlideOpts): void {
  const win = doc.defaultView
  if (!win) return
  let frame = 0

  const stop = () => {
    if (frame) win.cancelAnimationFrame(frame)
    frame = 0
  }
  // Any scrolling of the reader's own takes over straight away.
  for (const type of ['wheel', 'touchstart', 'keydown', 'mousedown'] as const) {
    win.addEventListener(type, stop, { passive: true })
  }

  doc.addEventListener('click', e => {
    const link = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[data-glide]')
    if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const hash = link.hash
    const target = hash ? doc.getElementById(decodeURIComponent(hash.slice(1))) : null
    if (!target) return
    e.preventDefault()
    stop()

    const padTop = parseFloat(win.getComputedStyle(doc.documentElement).scrollPaddingTop) || 0
    const startY = win.scrollY
    const maxY = doc.documentElement.scrollHeight - win.innerHeight
    const endY = Math.max(0, Math.min(maxY, target.getBoundingClientRect().top + startY - padTop))

    const arrive = () => {
      frame = 0
      win.history.pushState(null, '', hash)
      target.focus({ preventScroll: true })
      // A brief glow on the section so the eye lands where the scroll did.
      if (!opts.reduced) {
        target.classList.remove('arrived')
        void target.offsetWidth
        target.classList.add('arrived')
      }
    }

    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
    if (opts.reduced || Math.abs(endY - startY) < 2) {
      win.scrollTo({ top: endY, behavior: 'instant' })
      arrive()
      return
    }

    const distance = endY - startY
    const duration = glideDuration(distance)
    let t0 = 0
    const step = (now: number) => {
      if (!t0) t0 = now
      const t = Math.min(1, (now - t0) / duration)
      win.scrollTo({ top: startY + distance * glideEase(t), behavior: 'instant' })
      if (t < 1) frame = win.requestAnimationFrame(step)
      else arrive()
    }
    frame = win.requestAnimationFrame(step)
  })
}
