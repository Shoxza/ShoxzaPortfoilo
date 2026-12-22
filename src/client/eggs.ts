/**
 * Easter eggs, for friends who poke around. Hooks are data-egg attributes in the markup:
 * - league (the League of Legends picture, About): click it 5 times and an ice bird flies up out
 *   of it to the top of the page, then the whole page goes bright and frosty for 5 seconds.
 * - dash (the hyphen in "Hughes-Tretnes"): click it 3 times and a toast shouts at you.
 * - f1 (the F1 26 picture, About): a reaction GIF pops up.
 * - thunder (the OKC Thunder ticket, About): click it 5 times and a Thunder highlight pops up.
 * - max (the Red Bull Racing ticket, About): click it 3 times and a Max Verstappen clip plays, with sound.
 * - me (the portrait, About): a message in the console.
 * This module loads on the first click on one of them (client/egg-hooks.ts), so it costs
 * nothing on page load. The console podium is client/podium.ts.
 */

export const BRIGHT_MS = 5_000
export const LEAGUE_CLICKS = 5
export const DASH_CLICKS = 3
export const MAX_CLICKS = 3
export const MISINPUT = 'ITS A MISSINPUT CALM THE F*** DOWN'
export const REACTION = '/easter/f1-reaction.webp'
export const THUNDER = '/easter/thunder.webp'
export const VERSTAPPEN = '/easter/verstappen.mp4'
/** Sent by egg-hooks.ts to replay the click that loaded this module, without re-running other click handlers. */
export const REPLAY = 'egg-replay'

/** An original ice bird (not anyone's character art): swept wings, long tail, frosty blues. */
const BIRD = `<svg viewBox="0 0 120 84" aria-hidden="true" focusable="false">
  <defs><linearGradient id="egg-ice" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f4fbff"/><stop offset=".5" stop-color="#9fd8f6"/><stop offset="1" stop-color="#3b8fd2"/>
  </linearGradient></defs>
  <g fill="url(#egg-ice)">
    <path class="egg-wing egg-wing--l" d="M58 42C44 22 22 8 2 5c14 10 24 20 30 30-11-3-21-3-29 0 17 7 36 11 55 11z"/>
    <path class="egg-wing egg-wing--r" d="M62 42C76 22 98 8 118 5c-14 10-24 20-30 30 11-3 21-3 29 0-17 7-36 11-55 11z"/>
    <path d="M55 56l-8 26 13-12 13 12-8-26z" opacity=".85"/>
    <ellipse cx="60" cy="45" rx="7.5" ry="15"/>
    <circle cx="60" cy="28" r="6.5"/>
  </g>
  <path d="M57.5 30.5L60 37l2.5-6.5z" fill="#f2c14e"/>
</svg>`

interface Opts {
  reduced: boolean
  log?: (...args: unknown[]) => void
}

export function initEggs(doc: Document, { reduced, log = console.log }: Opts): void {
  const win = doc.defaultView ?? window
  const root = doc.documentElement
  const on = (egg: string, fn: (el: HTMLElement) => void) =>
    doc.querySelectorAll<HTMLElement>(`[data-egg="${egg}"]`).forEach(el => {
      el.addEventListener('click', () => fn(el))
      el.addEventListener(REPLAY, () => fn(el))
    })
  /** Runs fn on the nth quick click in a row (each within 1.5s of the last). */
  const quick = (n: number, fn: (el: HTMLElement) => void) => {
    let clicks = 0
    let last = 0
    return (el: HTMLElement) => {
      const now = Date.now()
      clicks = now - last < 1500 ? clicks + 1 : 1
      last = now
      if (clicks < n) return
      clicks = 0
      fn(el)
    }
  }
  /** A pop-up, one at a time: click anywhere or press Escape to close. Returns its close function. */
  const popUp = (media: HTMLElement, w: number) => {
    if (doc.querySelector('.egg-pop')) return
    const pop = doc.createElement('dialog')
    pop.className = 'egg-pop'
    pop.setAttribute('aria-label', 'Easter egg')
    pop.style.maxWidth = `min(${w}px, 80vw)`
    pop.append(media)
    doc.body.append(pop)
    const close = () => pop.remove()
    pop.addEventListener('click', close)
    pop.addEventListener('close', close)
    if (typeof pop.showModal === 'function') pop.showModal()
    else pop.setAttribute('open', '')
    return close
  }
  /** A GIF in a pop-up; it goes by itself after ms. */
  const popGif = (src: string, alt: string, width: number, height: number, ms: number) => {
    const close = popUp(Object.assign(doc.createElement('img'), { src, alt, width, height }), width)
    if (close) setTimeout(close, ms)
  }
  /** A video with sound in a pop-up; it goes by itself when it ends (or can't load). */
  const popVideo = (src: string, label: string, width: number, height: number) => {
    const video = Object.assign(doc.createElement('video'), { src, width, height, playsInline: true })
    video.setAttribute('aria-label', label)
    const close = popUp(video, width)
    if (!close) return
    video.addEventListener('ended', close)
    video.addEventListener('error', close)
    video.play().catch((e: DOMException) => {
      if (e.name !== 'NotAllowedError') return
      video.muted = true // sound is blocked: play it without
      video.play().catch(close)
    })
  }

  // League: five quick clicks.
  let brightUntil = 0
  let brightTimer: ReturnType<typeof setTimeout> | undefined
  const brighten = () => {
    if (!doc.querySelector('.egg-frost')) {
      const frost = doc.createElement('div')
      frost.className = 'egg-frost'
      doc.body.append(frost)
      void frost.offsetWidth // so it fades in
    }
    root.classList.add('egg-bright')
    brightUntil = Date.now() + BRIGHT_MS
    clearTimeout(brightTimer)
    brightTimer = setTimeout(() => root.classList.remove('egg-bright'), BRIGHT_MS)
  }
  const flyFrom = (from: Element) => {
    const r = from.getBoundingClientRect()
    const bird = doc.createElement('div')
    bird.className = 'egg-bird'
    bird.innerHTML = BIRD
    doc.body.append(bird)
    const w = 120
    const x0 = r.left + r.width / 2 - w / 2
    const y0 = r.top + r.height / 2 - 42
    const x1 = win.innerWidth / 2 - w / 2
    const anim = bird.animate(
      [
        { transform: `translate(${x0}px, ${y0}px) scale(0.3)`, opacity: 0 },
        { transform: `translate(${x0}px, ${y0 - 40}px) scale(0.9)`, opacity: 1, offset: 0.15 },
        { transform: `translate(${(x0 + x1) / 2 + 90}px, ${y0 * 0.45}px) scale(1.3) rotate(8deg)`, offset: 0.55 },
        { transform: `translate(${x1}px, -30px) scale(1.6) rotate(-4deg)`, opacity: 1, offset: 0.9 },
        { transform: `translate(${x1}px, -140px) scale(1.8)`, opacity: 0 },
      ],
      { duration: 1700, easing: 'cubic-bezier(.4,0,.3,1)' },
    )
    // The page lights up as the bird reaches the top.
    setTimeout(brighten, 1450)
    anim.onfinish = () => bird.remove()
  }
  on(
    'league',
    quick(LEAGUE_CLICKS, el => {
      if (Date.now() < brightUntil) return brighten()
      if (reduced || typeof el.animate !== 'function') brighten()
      else flyFrom(el)
    }),
  )

  // The hyphen: three quick clicks for a toast, and the hyphen jolts.
  let toast: HTMLElement | undefined
  let toastTimer: ReturnType<typeof setTimeout> | undefined
  on(
    'dash',
    quick(DASH_CLICKS, dash => {
      if (!toast) {
        toast = doc.createElement('div')
        toast.className = 'egg-toast'
        toast.setAttribute('role', 'status')
        doc.body.append(toast)
      }
      toast.textContent = MISINPUT
      toast.classList.remove('show')
      void toast.offsetWidth // restart the pop-in if it's clicked again
      toast.classList.add('show')
      clearTimeout(toastTimer)
      toastTimer = setTimeout(() => toast!.classList.remove('show'), 3200)
      dash.classList.remove('hit')
      void dash.offsetWidth
      dash.classList.add('hit')
    }),
  )

  // F1 26: the reaction GIF (one loop is about 5.5s).
  on('f1', () => popGif(REACTION, 'An unimpressed F1 driver', 281, 498, 6000))

  // OKC Thunder: five quick clicks for a highlight (two loops).
  on('thunder', quick(LEAGUE_CLICKS, () => popGif(THUNDER, 'An OKC Thunder highlight', 270, 270, 5000)))

  // Red Bull Racing: three quick clicks for Max.
  on('max', quick(MAX_CLICKS, () => popVideo(VERSTAPPEN, 'Max Verstappen looks up and folds his arms', 720, 405)))

  // The portrait.
  on('me', () =>
    log('%cYou picked me?!%c\nThat means you should hire me now.', 'font-size:20px;font-weight:800;color:#f2c14e', 'font-size:14px;color:inherit'),
  )
}
