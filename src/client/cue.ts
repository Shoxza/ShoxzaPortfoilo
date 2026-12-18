/**
 * The scroll cue's line. At the top of the page it is idle and the CSS glides a blue segment down
 * its groove. Once you scroll, the scroll takes over: the line stretches down the page towards the
 * Projects heading, filling blue behind a glowing tip, and when the tip gets there the heading lights
 * up. Scrolling back up draws it back, and the idle glide starts again at the top.
 */

/** The line's resting length, matching .cue-line in the CSS. */
export const REST = 110

export interface CueState {
  idle: boolean
  /** How far along the line the tip is, 0 to 1. */
  p: number
  /** The line's length in px. */
  len: number
  done: boolean
}

/**
 * Where the line is for a scroll position. `reach` is how far below the line's top the heading sits;
 * the whole draw plays over the first half screen of scrolling, eased so it starts quick and lands soft.
 */
export function cueState(scrollY: number, viewport: number, reach: number): CueState {
  if (scrollY < 8) return { idle: true, p: 0, len: REST, done: false }
  const t = Math.min(1, scrollY / (viewport * 0.5))
  const p = 1 - (1 - t) ** 3
  const len = Math.round(REST + Math.max(0, reach - REST) * p)
  return { idle: false, p, len, done: t >= 1 }
}

export function initCue(win: Window, root: Document) {
  const cue = root.querySelector<HTMLElement>('[data-cue]')
  const line = cue?.querySelector<HTMLElement>('.cue-line')
  const title = root.querySelector<HTMLElement>('.section-title')
  if (!cue || !line) return
  let reach = REST
  let wasDone = false
  let queued = false

  /** Distance from the line's top to just above the heading, measured in page coordinates. */
  const measure = () => {
    if (!title) return
    const lineTop = line.getBoundingClientRect().top + win.scrollY
    const titleTop = title.getBoundingClientRect().top + win.scrollY
    reach = Math.max(REST, titleTop - lineTop - 18)
  }

  const update = () => {
    queued = false
    const s = cueState(win.scrollY, win.innerHeight, reach)
    cue.classList.toggle('idle', s.idle)
    cue.classList.toggle('drawing', !s.idle && !s.done)
    cue.classList.toggle('done', s.done)
    line.style.setProperty('--p', s.p.toFixed(4))
    line.style.setProperty('--len', `${s.len}px`)
    // The heading lights up once each time the line arrives.
    if (s.done && !wasDone && title) {
      title.classList.remove('lit')
      void title.offsetWidth
      title.classList.add('lit')
    }
    if (s.idle) title?.classList.remove('lit')
    wasDone = s.done
  }

  win.addEventListener(
    'scroll',
    () => {
      if (queued) return
      queued = true
      win.requestAnimationFrame(update)
    },
    { passive: true },
  )
  win.addEventListener('resize', () => {
    measure()
    update()
  })
  measure()
  update()
}
