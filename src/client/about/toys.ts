import { MONACO_CORNERS } from '../../render/about/monaco'
import { plotOnMap } from './worldmap'
import { DENIED_MESSAGE, distanceMessage, haversineKm, type LatLon } from './distance'

/** Ticket stubs flip on click. The fact stays on the front, so nothing is hidden. */
export function initTickets(root: Document): void {
  for (const t of root.querySelectorAll<HTMLButtonElement>('button.ticket')) {
    t.addEventListener('click', () => {
      const on = t.getAttribute('aria-pressed') !== 'true'
      t.setAttribute('aria-pressed', String(on))
      t.classList.toggle('flipped', on)
    })
  }
}

/** Lower case, letters and digits only: "Counter-Strike 2" and "counter strike 2" are the same. */
const gameKey = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')

/** True when Discord's game name is this tile's game (Discord's may be longer: "Football Manager 2027"). */
export function isPlaying(discordGame: string | null, match: string): boolean {
  if (!discordGame) return false
  const k = gameKey(match)
  return k.length > 0 && gameKey(discordGame).startsWith(k)
}

/** Waits between the roulette's hops, in ms: quick at first, slowing into the pick. */
export function hopDelays(hops: number): number[] {
  return Array.from({ length: hops }, (_, i) => Math.round(55 + 260 * Math.pow(i / Math.max(1, hops - 1), 2.2)))
}

interface GamesOptions {
  reduced: boolean
  random?: () => number
}

/**
 * The games card. Tiles light up with LIVE while Discord says I'm playing that game (the ticker
 * sends a "presence" event on the document). "Pick one for me" runs a roulette over the tiles
 * and lands on a game, never the same one twice in a row.
 */
export function initGames(root: Document, opts: GamesOptions): void {
  const tiles = [...root.querySelectorAll<HTMLElement>('#games li.game')]
  const btn = root.querySelector<HTMLButtonElement>('#games button.pick')
  const out = root.querySelector<HTMLElement>('#games .pick-out')
  const random = opts.random ?? Math.random

  root.addEventListener('presence', e => {
    const game = (e as CustomEvent<{ game: string | null }>).detail?.game ?? null
    for (const t of tiles) {
      const on = isPlaying(game, t.dataset.match ?? '')
      t.toggleAttribute('data-live', on)
      t.querySelector<HTMLElement>('.live')!.hidden = !on
    }
  })

  if (!btn || !out || !tiles.length) return
  let last = -1
  const name = (i: number) => tiles[i].querySelector('strong')?.textContent ?? ''
  const land = (i: number) => {
    for (const t of tiles) t.removeAttribute('data-hop')
    tiles.forEach((t, j) => t.toggleAttribute('data-picked', j === i))
    out.textContent = `Tonight: ${name(i)}`
    last = i
    setBusy(btn, false)
  }

  btn.addEventListener('click', () => {
    if (isBusy(btn)) return
    // Any game but the last pick.
    let pick = Math.floor(random() * (tiles.length - 1))
    if (tiles.length > 1 && pick >= last && last >= 0) pick++
    pick = Math.min(pick, tiles.length - 1)
    if (opts.reduced || tiles.length < 2) return land(pick)

    setBusy(btn, true)
    out.textContent = ''
    for (const t of tiles) t.removeAttribute('data-picked')
    // Two laps or so, ending on the pick.
    const start = last >= 0 ? last : 0
    const hops = tiles.length * 2 + ((pick - start + tiles.length) % tiles.length)
    const delays = hopDelays(hops)
    let at = start
    let step = 0
    const hop = () => {
      at = (at + 1) % tiles.length
      for (const t of tiles) t.toggleAttribute('data-hop', t === tiles[at])
      step++
      if (step < hops) setTimeout(hop, delays[step])
      else setTimeout(() => land(pick), 120)
    }
    setTimeout(hop, delays[0])
  })
}

/** Busy state via aria-disabled, not the disabled property: disabling a focused button drops keyboard focus. */
const setBusy = (btn: HTMLButtonElement, busy: boolean) => btn.setAttribute('aria-disabled', String(busy))
const isBusy = (btn: HTMLButtonElement) => btn.getAttribute('aria-disabled') === 'true'

/** Throw the ball; Piper brings it back. One ball in flight at a time. */
/** How long to wait for an answer to the permission prompt before falling back. */
const PROMPT_WATCHDOG_MS = 15_000

/** Opt-in distance to Gjøvik, worked out in the browser. Nothing is sent anywhere. */
export function initDistance(root: Document, target: LatLon, geo: Geolocation | undefined): void {
  const btn = root.querySelector<HTMLButtonElement>('#distance button.locate')
  const out = root.querySelector<HTMLElement>('#distance .distance-out')
  if (!btn || !out) return
  const show = (text: string) => {
    out.textContent = text
    setBusy(btn, false)
  }
  btn.addEventListener('click', () => {
    if (isBusy(btn)) return
    if (!geo) return show(DENIED_MESSAGE)
    setBusy(btn, true)
    out.textContent = 'Checking…'
    // Browsers may never answer if the prompt is ignored or dismissed; the API timeout doesn't cover that.
    const watchdog = setTimeout(() => show(DENIED_MESSAGE), PROMPT_WATCHDOG_MS)
    try {
      geo.getCurrentPosition(
        pos => {
          clearTimeout(watchdog)
          const you = { lat: pos.coords.latitude, lon: pos.coords.longitude }
          const km = haversineKm(you, target)
          show(distanceMessage(km))
          plotOnMap(root, target, you, km)
        },
        () => {
          clearTimeout(watchdog)
          show(DENIED_MESSAGE)
        },
        { enableHighAccuracy: false, timeout: 10_000, maximumAge: 600_000 },
      )
    } catch {
      clearTimeout(watchdog)
      show(DENIED_MESSAGE)
    }
  })
}

/** Name of the Monaco corner closest to (x, y) on the map's 0–100 grid. */
export function nearestCorner(x: number, y: number): string {
  let best = MONACO_CORNERS[0]
  let bestD = Infinity
  for (const c of MONACO_CORNERS) {
    const d = (c.x - x) ** 2 + (c.y - y) ** 2
    if (d < bestD) {
      bestD = d
      best = c
    }
  }
  return best.name
}

interface Rect {
  left: number
  top: number
  width: number
  height: number
}
interface Box {
  x: number
  y: number
  width: number
  height: number
}

/** Pointer position → viewBox units, for an SVG drawn with the default xMidYMid meet (letterboxed). */
export function clientToViewBox(rect: Rect, vb: Box, clientX: number, clientY: number): { x: number; y: number } {
  const scale = Math.min(rect.width / vb.width, rect.height / vb.height)
  const offX = rect.left + (rect.width - vb.width * scale) / 2
  const offY = rect.top + (rect.height - vb.height * scale) / 2
  return { x: vb.x + (clientX - offX) / scale, y: vb.y + (clientY - offY) / scale }
}

/**
 * Monaco mini-map: hover or tap names the nearest corner and lights the line.
 * Keyboard: the "Next corner" button steps through corners (arrows go both ways).
 */
export function initMonaco(root: Document): void {
  const svg = root.querySelector<SVGSVGElement>('#setup svg.monaco')
  const label = root.querySelector<HTMLElement>('#setup .corner-name')
  const step = root.querySelector<HTMLButtonElement>('#setup button.corner-step')
  if (!svg || !label) return
  const dots = [...svg.querySelectorAll<SVGCircleElement>('.corner')]
  let index = -1

  const showCorner = (i: number) => {
    index = i
    svg.classList.add('lit')
    const name = MONACO_CORNERS[i].name
    if (label.textContent !== name) label.textContent = name
    dots.forEach((d, j) => d.classList.toggle('on', j === i))
  }
  const fromPointer = (e: PointerEvent | MouseEvent) => {
    const r = svg.getBoundingClientRect()
    const vb = svg.viewBox.baseVal
    const p = clientToViewBox(r, vb, e.clientX, e.clientY)
    const name = nearestCorner(p.x, p.y)
    showCorner(MONACO_CORNERS.findIndex(c => c.name === name))
  }
  svg.addEventListener('pointermove', fromPointer)
  svg.addEventListener('click', fromPointer)

  if (!step) return
  const n = MONACO_CORNERS.length
  step.addEventListener('click', () => showCorner((index + 1) % n))
  step.addEventListener('keydown', e => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!d) return
    e.preventDefault()
    showCorner((index + d + n) % n)
  })
}
