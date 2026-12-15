import { animate } from 'animejs'
import type { Stop } from '../../data/about'

type StopId = Stop['id']

interface JourneyOptions {
  reduced: boolean
  observe?: (el: Element, onVisible: () => void) => void
}

/** Fires once when the element is 40% visible, then stops watching. */
const observeOnce = (el: Element, onVisible: () => void) => {
  if (typeof IntersectionObserver === 'undefined') return onVisible()
  const io = new IntersectionObserver(
    entries => {
      if (entries.some(e => e.isIntersecting)) {
        io.disconnect()
        onVisible()
      }
    },
    { threshold: 0.4 },
  )
  io.observe(el)
}

/** Room between a marker's centre and the tip, and kept clear of the map's edges, in px. */
const TIP_GAP = 24
const TIP_EDGE = 4

/**
 * Map stops and the stop list highlight together. Hovering or focusing a stop shows its text in
 * a tip beside it; clicking (or tapping) pins the tip until you click elsewhere, click the same
 * stop again or press Escape. The racing line draws itself once.
 */
export function initJourney(root: Document, opts: JourneyOptions) {
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('.stop-btn')]
  const rows = new Map([...root.querySelectorAll<HTMLElement>('ol.stop-list li')].map(li => [li.dataset.stop as StopId, li]))
  const map = root.querySelector<HTMLElement>('.journey-map')
  const tip = root.querySelector<HTMLElement>('.stop-tip')
  // Default: the latest driven turn.
  const driven = buttons.filter(b => b.dataset.status === 'driven')
  let active = (driven[driven.length - 1]?.dataset.stop ?? buttons[0]?.dataset.stop) as StopId
  let pinned: StopId | null = null
  let shown: StopId | null = null

  const highlight = (id: StopId) => {
    active = id
    for (const b of buttons) b.toggleAttribute('data-active', b.dataset.stop === id)
    for (const [rid, li] of rows) li.toggleAttribute('data-active', rid === id)
  }

  const place = (b: HTMLButtonElement) => {
    if (!tip || !map) return
    tip.style.left = b.style.left
    tip.style.top = b.style.top
    tip.style.removeProperty('--shift')
    tip.classList.remove('stop-tip--below')
    const mapBox = map.getBoundingClientRect()
    const box = tip.getBoundingClientRect()
    if (!mapBox.width || !box.width) return
    // Kept inside the map sideways; flipped under the marker when there's no room above it.
    const shift = Math.max(mapBox.left + TIP_EDGE - box.left, 0) + Math.min(mapBox.right - TIP_EDGE - box.right, 0)
    if (shift) tip.style.setProperty('--shift', `${Math.round(shift)}px`)
    if (box.top < mapBox.top - TIP_GAP) tip.classList.add('stop-tip--below')
  }

  const show = (id: StopId) => {
    highlight(id)
    const b = buttons.find(x => x.dataset.stop === id)
    const li = rows.get(id)
    if (!tip || !b || !li) return
    const i = buttons.indexOf(b)
    tip.querySelector('.tip-turn')!.textContent = `T${i + 1}`
    tip.querySelector('.tip-name')!.innerHTML = li.querySelector('strong')?.innerHTML ?? ''
    tip.querySelector('.tip-year')!.textContent = li.querySelector('.year')?.textContent ?? ''
    tip.querySelector('.tip-line')!.textContent = li.querySelector('.line')?.textContent ?? ''
    tip.dataset.status = b.dataset.status
    tip.toggleAttribute('data-pinned', pinned === id)
    const fresh = shown !== id || tip.hidden
    tip.hidden = false
    shown = id
    place(b)
    if (fresh && !opts.reduced) {
      tip.classList.remove('stop-tip--in')
      void tip.offsetWidth
      tip.classList.add('stop-tip--in')
    }
    for (const x of buttons) x.setAttribute('aria-expanded', String(x === b && pinned === id))
  }

  const hide = () => {
    shown = null
    if (tip) tip.hidden = true
    for (const x of buttons) x.setAttribute('aria-expanded', 'false')
  }

  /** After the pointer or focus leaves a stop: back to the pinned tip, or none. */
  const settle = () => (pinned ? show(pinned) : hide())

  buttons.forEach((b, i) => {
    const id = b.dataset.stop as StopId
    b.setAttribute('aria-expanded', 'false')
    b.addEventListener('mouseenter', () => show(id))
    b.addEventListener('mouseleave', settle)
    b.addEventListener('focus', () => show(id))
    b.addEventListener('blur', () => {
      // Moving focus to another stop shows that one; otherwise fall back.
      setTimeout(() => {
        if (!buttons.includes(root.activeElement as HTMLButtonElement)) settle()
      })
    })
    b.addEventListener('click', () => {
      pinned = pinned === id ? null : id
      if (pinned) show(id)
      else hide()
    })
    b.addEventListener('keydown', e => {
      const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
      if (!step) return
      e.preventDefault()
      buttons[(i + step + buttons.length) % buttons.length].focus()
    })
  })
  for (const [id, li] of rows) li.addEventListener('mouseenter', () => highlight(id))

  // Clicking anywhere but a stop (or the tip itself) lets go of the pinned tip.
  root.addEventListener('click', e => {
    const t = e.target as Element | null
    if (!pinned || t?.closest?.('.stop-btn, .stop-tip')) return
    pinned = null
    hide()
  })
  root.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !shown) return
    pinned = null
    hide()
  })
  // The tip is placed in px against the map's size; re-place it when that changes.
  root.defaultView?.addEventListener('resize', () => {
    const b = buttons.find(x => x.dataset.stop === shown)
    if (b) place(b)
  })

  const line = root.querySelector<SVGPathElement>('path.racing-line')
  if (line && map && !opts.reduced) {
    let drawn = false
    ;(opts.observe ?? observeOnce)(map, () => {
      if (drawn) return
      drawn = true
      const len = typeof line.getTotalLength === 'function' ? line.getTotalLength() : 2000
      line.style.strokeDasharray = String(len)
      animate(line, { strokeDashoffset: [len, 0], duration: 1200, ease: 'outExpo' })
    })
  }

  highlight(active)
  return { highlight, active: () => active, pinned: () => pinned }
}
