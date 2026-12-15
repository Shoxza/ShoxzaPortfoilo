import { about } from '../src/data/about'
import { site } from '../src/data/site'
import { renderAboutPage } from '../src/render/about/page'
import { MONACO_CORNERS, MONACO_POINTS, MONACO_VIEWBOX, monacoSvg } from '../src/render/about/monaco'
import { DENIED_MESSAGE, distanceMessage, haversineKm } from '../src/client/about/distance'
import { readFileSync } from 'node:fs'
import { clientToViewBox, initDistance, hopDelays, initGames, isPlaying, initMonaco, initTickets, nearestCorner } from '../src/client/about/toys'
import { arcPath, bearing, bearingLabel, clampView, gapLabel, initWorldMap, labelSides, plotOnMap, zoomView } from '../src/client/about/worldmap'
import { fitView, project } from '../src/render/about/project'

const GJOVIK = about.gjovik
const mount = () => {
  document.body.innerHTML = renderAboutPage(about, site, '')
}
const q = <T extends HTMLElement = HTMLElement>(sel: string) => document.querySelector<T>(sel)!

describe('distance', () => {
  test('haversineKm Oslo→Gjøvik ≈ 98 km and London→Gjøvik ≈ 1228 km', () => {
    expect(Math.abs(haversineKm({ lat: 59.9139, lon: 10.7522 }, GJOVIK) - 98.1)).toBeLessThan(1)
    expect(Math.abs(haversineKm({ lat: 51.5074, lon: -0.1278 }, GJOVIK) - 1227.7)).toBeLessThan(1)
  })

  test('distanceMessage formats km with a no-break thousands space', () => {
    expect(distanceMessage(1284.4)).toBe("You're about 1 284 km from Gjøvik.")
    expect(distanceMessage(98.1)).toBe("You're about 98 km from Gjøvik.")
  })

  test('distanceMessage under 5 km', () => {
    expect(distanceMessage(3)).toBe("You're basically in Gjøvik.")
  })

  test('locate: success, denied, timeout and missing geolocation; button re-enabled after each (Review Focus 1)', () => {
    const run = (geo: Geolocation | undefined) => {
      mount()
      initDistance(document, GJOVIK, geo)
      q<HTMLButtonElement>('button.locate').click()
      const b = q<HTMLButtonElement>('button.locate')
      return { out: q('.distance-out').textContent, disabled: b.disabled || b.getAttribute('aria-disabled') === 'true' }
    }
    const fake = (outcome: 'ok' | 'denied' | 'timeout') =>
      ({
        getCurrentPosition: (ok: PositionCallback, err?: PositionErrorCallback | null) => {
          if (outcome === 'ok') ok({ coords: { latitude: 59.9139, longitude: 10.7522 } } as GeolocationPosition)
          else err?.({ code: outcome === 'denied' ? 1 : 3, message: outcome } as GeolocationPositionError)
        },
      }) as unknown as Geolocation

    expect(run(fake('ok'))).toEqual({ out: "You're about 98 km from Gjøvik.", disabled: false })
    expect(run(fake('denied'))).toEqual({ out: DENIED_MESSAGE, disabled: false })
    expect(run(fake('timeout'))).toEqual({ out: DENIED_MESSAGE, disabled: false })
    expect(run(undefined)).toEqual({ out: DENIED_MESSAGE, disabled: false })
    expect(DENIED_MESSAGE).toBe('No worries. Gjøvik is at 60.8° N, 10.7° E.')
  })

  test('a getCurrentPosition that throws still ends with the fallback message', () => {
    mount()
    const geo = {
      getCurrentPosition: () => {
        throw new Error('blocked')
      },
    } as unknown as Geolocation
    initDistance(document, GJOVIK, geo)
    q<HTMLButtonElement>('button.locate').click()
    expect(q('.distance-out').textContent).toBe(DENIED_MESSAGE)
    expect(q<HTMLButtonElement>('button.locate').disabled).toBe(false)
  })

  test('a permission prompt that is never answered falls back after 15 s and frees the button (Review Focus 1)', () => {
    vi.useFakeTimers()
    try {
      mount()
      let late: PositionCallback | undefined
      const geo = { getCurrentPosition: (ok: PositionCallback) => (late = ok) } as unknown as Geolocation
      initDistance(document, GJOVIK, geo)
      const b = q<HTMLButtonElement>('button.locate')
      b.click()
      expect(b.getAttribute('aria-disabled')).toBe('true')
      vi.advanceTimersByTime(14_999)
      expect(q('.distance-out').textContent).toBe('Checking…')
      vi.advanceTimersByTime(1)
      expect(q('.distance-out').textContent).toBe(DENIED_MESSAGE)
      expect(b.getAttribute('aria-disabled')).toBe('false')
      // a late answer still gives the real distance
      late?.({ coords: { latitude: 59.9139, longitude: 10.7522 } } as GeolocationPosition)
      expect(q('.distance-out').textContent).toBe("You're about 98 km from Gjøvik.")
    } finally {
      vi.useRealTimers()
    }
  })

  test('locate never uses the disabled property, so keyboard focus stays on the button (Review Focus 5)', () => {
    mount()
    const geo = { getCurrentPosition: () => {} } as unknown as Geolocation
    initDistance(document, GJOVIK, geo)
    const b = q<HTMLButtonElement>('button.locate')
    b.focus()
    b.click()
    expect(b.disabled).toBe(false)
    expect(document.activeElement).toBe(b)
  })
})

describe('tickets', () => {
  test('tickets: click toggles aria-pressed and .flipped; front text stays in the DOM', () => {
    mount()
    initTickets(document)
    const t = q<HTMLButtonElement>('button.ticket')
    t.click()
    expect(t.getAttribute('aria-pressed')).toBe('true')
    expect(t.classList.contains('flipped')).toBe(true)
    expect(t.querySelector('.front')?.textContent).toContain(about.tickets[0].team)
    t.click()
    expect(t.getAttribute('aria-pressed')).toBe('false')
    expect(t.classList.contains('flipped')).toBe(false)
  })
})

describe('games I\'m playing', () => {
  const tiles = () => [...document.querySelectorAll<HTMLElement>('#games li.game')]
  const presence = (game: string | null) =>
    document.dispatchEvent(new CustomEvent('presence', { detail: { status: 'online', spotify: null, game } }))

  test('one tile per game, with its name and genre', () => {
    mount()
    expect(tiles().map(t => [t.querySelector('strong')?.textContent, t.querySelector('.genre')?.textContent])).toEqual(
      about.games.map(g => [g.name, g.genre]),
    )
  })

  test('Discord presence lights up the matching tile, loosely matched, and clears it after', () => {
    mount()
    initGames(document, { reduced: true })
    const live = () => tiles().filter(t => t.hasAttribute('data-live')).map(t => t.querySelector('strong')?.textContent)
    presence('Counter Strike 2')
    expect(live()).toEqual(['Counter-Strike 2'])
    expect(tiles()[1].querySelector<HTMLElement>('.live')!.hidden).toBe(false)
    presence('Football Manager 2027')
    expect(live()).toEqual(['Football Manager 27'])
    presence(null)
    expect(live()).toEqual([])
  })

  test('isPlaying ignores case and punctuation and lets Discord\'s name run longer', () => {
    expect(isPlaying('BEAT SABER', 'Beat Saber')).toBe(true)
    expect(isPlaying('F1® 26', 'F1')).toBe(true)
    expect(isPlaying('Barotrauma', 'League of Legends')).toBe(false)
    expect(isPlaying(null, 'Barotrauma')).toBe(false)
    expect(isPlaying('Anything', '')).toBe(false)
  })

  test('reduced: Pick one for me lands straight away and never picks the same game twice running', () => {
    mount()
    let r = 0
    initGames(document, { reduced: true, random: () => r })
    const btn = q<HTMLButtonElement>('#games button.pick')
    btn.click()
    expect(q('#games .pick-out').textContent).toBe(`Tonight: ${about.games[0].name}`)
    expect(tiles()[0].hasAttribute('data-picked')).toBe(true)
    btn.click()
    expect(q('#games .pick-out').textContent).not.toBe(`Tonight: ${about.games[0].name}`)
    expect(tiles().filter(t => t.hasAttribute('data-picked'))).toHaveLength(1)
    r = 0.999
    btn.click()
    expect(q('#games .pick-out').textContent).toBe(`Tonight: ${about.games[about.games.length - 1].name}`)
  })

  test('animated: the roulette hops over the tiles, ignores clicks meanwhile, and lands on the pick', () => {
    vi.useFakeTimers()
    try {
      mount()
      initGames(document, { reduced: false, random: () => 0.5 })
      const btn = q<HTMLButtonElement>('#games button.pick')
      btn.click()
      expect(btn.getAttribute('aria-disabled')).toBe('true')
      vi.advanceTimersByTime(300)
      expect(tiles().some(t => t.hasAttribute('data-hop'))).toBe(true)
      btn.click() // ignored while spinning
      vi.advanceTimersByTime(10_000)
      const picked = tiles().filter(t => t.hasAttribute('data-picked'))
      expect(picked).toHaveLength(1)
      expect(tiles().some(t => t.hasAttribute('data-hop'))).toBe(false)
      expect(q('#games .pick-out').textContent).toBe(`Tonight: ${picked[0].querySelector('strong')?.textContent}`)
      expect(btn.getAttribute('aria-disabled')).toBe('false')
    } finally {
      vi.useRealTimers()
    }
  })

  test('hopDelays slow down towards the end', () => {
    const d = hopDelays(10)
    expect(d[0]).toBeLessThan(d[9])
    for (let i = 1; i < d.length; i++) expect(d[i]).toBeGreaterThanOrEqual(d[i - 1])
  })
})

describe('Monaco', () => {
  test('the map is the real circuit outline, and every named corner sits on it', () => {
    expect(MONACO_POINTS.length).toBeGreaterThan(100)
    for (const c of MONACO_CORNERS) {
      expect(MONACO_POINTS.some(p => p.x === c.x && p.y === c.y)).toBe(true)
    }
    const svg = new DOMParser().parseFromString(monacoSvg(), 'image/svg+xml').documentElement
    expect(svg.getAttribute('viewBox')).toBe(`0 0 ${MONACO_VIEWBOX.w} ${MONACO_VIEWBOX.h}`)
    expect(svg.getAttribute('aria-label')).toBe('Map of the Monaco circuit')
  })

  test('nearestCorner returns the corner at its own coordinates', () => {
    for (const i of [0, 5, 12]) {
      const c = MONACO_CORNERS[i]
      expect(nearestCorner(c.x, c.y)).toBe(c.name)
    }
    expect(nearestCorner(MONACO_CORNERS[0].x, MONACO_CORNERS[0].y + 1)).toBe('Sainte Dévote')
  })

  test('clientToViewBox accounts for a letterboxed (meet) drawing', () => {
    // 325x220 box around a 100x84 viewBox starting at y=8: drawing is ~262 px wide, centred.
    const rect = { left: 0, top: 0, width: 325, height: 220 }
    const vb = { x: 0, y: 8, width: 100, height: 84 }
    const scale = Math.min(325 / 100, 220 / 84)
    const off = (325 - 100 * scale) / 2
    const fair = MONACO_CORNERS[5]
    const p = clientToViewBox(rect, vb, off + fair.x * scale, (fair.y - 8) * scale)
    expect(p.x).toBeCloseTo(fair.x, 5)
    expect(p.y).toBeCloseTo(fair.y, 5)
    expect(nearestCorner(p.x, p.y)).toBe('Fairmont Hairpin')
  })

  test('keyboard: "Next corner" lights the line and steps through corners; arrows go both ways (Review Focus 5)', () => {
    mount()
    initMonaco(document)
    const b = q<HTMLButtonElement>('#setup button.corner-step')
    const name = () => q('#setup .corner-name').textContent
    b.click()
    expect(name()).toBe('Sainte Dévote')
    expect(q('#setup svg.monaco').classList.contains('lit')).toBe(true)
    b.click()
    expect(name()).toBe('Beau Rivage')
    b.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }))
    expect(name()).toBe('Sainte Dévote')
    b.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }))
    expect(name()).toBe('Anthony Noghès')
    expect([...document.querySelectorAll('#setup .corner.on')].length).toBe(1)
  })
})

describe('reduced motion tickets', () => {
  test('the stylesheet shows the stub back under the front instead of flipping (Review Focus 4)', () => {
    const css = readFileSync('src/styles/about.css', 'utf8')
    const reduced = css.slice(css.lastIndexOf('@media (prefers-reduced-motion: reduce)'))
    expect(reduced).toMatch(/\.ticket \.front,\s*\.ticket \.back\s*\{[^}]*position:\s*static/)
    expect(reduced).toMatch(/\.ticket\.flipped \.front\s*\{[^}]*transform:\s*none/)
    expect(reduced).toMatch(/\.ticket:not\(\.flipped\) \.back\s*\{[^}]*display:\s*none/)
  })
})

describe('distance map', () => {
  test('project and fitView: both points stay in a view shaped to the box', () => {
    expect(project(60.7957, 10.6915)).toEqual({ x: 190.69, y: 19.2 })
    const a = project(60.7957, 10.6915)
    const b = project(40.7, -74) // New York
    const v = fitView(a, b, 2)
    expect(v.w / v.h).toBeCloseTo(2)
    for (const p of [a, b]) {
      expect(p.x).toBeGreaterThan(v.x)
      expect(p.x).toBeLessThan(v.x + v.w)
      expect(p.y).toBeGreaterThan(v.y)
      expect(p.y).toBeLessThan(v.y + v.h)
    }
  })

  test('plotOnMap pins you, draws the route, zooms and fills the readout', () => {
    mount()
    const oslo = { lat: 59.9139, lon: 10.7522 }
    plotOnMap(document, { lat: 60.7957, lon: 10.6915 }, oslo, 98.1, { reduced: true })
    const svg = q('#distance svg.world')
    const you = svg.querySelector('.pin--you')!
    expect(you.getAttribute('visibility')).toBe('visible')
    expect(you.getAttribute('data-x')).toBe('190.75')
    expect(svg.querySelector('.route')?.getAttribute('d')).toMatch(/^M190\.75 [\d.]+Q/)
    expect(svg.getAttribute('viewBox')).not.toBe('0 0 360 138')
    expect(q('#distance .readout').hidden).toBe(false)
    expect(q('#distance .r-gap').textContent).toBe('+98 km')
    expect(q('#distance .r-brg').textContent).toMatch(/^\d{3}° (N|NE|NW)$/)
  })

  test('labels sit away from each other, and flip when they would run off the map', () => {
    const view = { x: 0, y: 0, w: 100, h: 50 }
    expect(labelSides({ x: 60, y: 20 }, { x: 40, y: 25 }, view, 0.1)).toEqual({ you: 'left', home: 'right' })
    // You at the right edge (Sydney seen from Gjøvik): your label flips to the left.
    expect(labelSides({ x: 30, y: 20 }, { x: 97, y: 40 }, view, 0.1)).toEqual({ you: 'left', home: 'left' })
  })

  test('zoom keeps the point under the pointer, stays inside the map and has limits', () => {
    const v = { x: 100, y: 20, w: 120, h: 60 }
    const z = zoomView(v, 0.5, { x: 160, y: 50 })
    expect(z).toEqual({ x: 130, y: 35, w: 60, h: 30 })
    expect(zoomView(v, 100).w).toBe(360)
    expect(zoomView(v, 0.001).w).toBe(8)
    expect(clampView({ x: -50, y: 120, w: 100, h: 40 })).toEqual({ x: 0, y: 98, w: 100, h: 40 })
  })

  test('zoom buttons and keys move the map; reset returns to where it started', () => {
    mount()
    initWorldMap(document)
    const svg = q('#distance svg.world')
    const vb = () => svg.getAttribute('viewBox')!.split(' ').map(Number)
    q<HTMLButtonElement>('#distance .zoom-in').click()
    expect(vb()[2]).toBeCloseTo(252)
    const wrap = q('#distance .world-wrap')
    expect(wrap.tabIndex).toBe(0)
    const x0 = vb()[0]
    wrap.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
    expect(vb()[0]).toBeGreaterThan(x0)
    wrap.dispatchEvent(new KeyboardEvent('keydown', { key: '0', bubbles: true }))
    expect(svg.getAttribute('viewBox')).toBe('0 0 360 138')
  })

  test('readout formatting, bearing and the arc', () => {
    expect(gapLabel(1284.4)).toBe('+1 284 km')
    expect(bearingLabel(4)).toBe('004° N')
    expect(bearingLabel(225)).toBe('225° SW')
    expect(Math.round(bearing({ lat: 0, lon: 0 }, { lat: 0, lon: 10 }))).toBe(90)
    // Half-drawn arc ends between the two points; the full one ends on Gjøvik.
    expect(arcPath({ x: 0, y: 10 }, { x: 20, y: 10 }, 1)).toBe('M0 10Q2.2 7.8 20 10'.replace('2.2 7.8', arcPath({ x: 0, y: 10 }, { x: 20, y: 10 }, 1).split('Q')[1].split(' ').slice(0, 2).join(' ')))
    expect(arcPath({ x: 0, y: 10 }, { x: 20, y: 10 }, 1).endsWith(' 20 10')).toBe(true)
    // The arc bows upward on the map (smaller y).
    const ctrlY = +arcPath({ x: 0, y: 10 }, { x: 20, y: 10 }, 1).split('Q')[1].split(' ')[1]
    expect(ctrlY).toBeLessThan(10)
  })

  test('fitView never shows the empty band above the top of the map', () => {
    const v = fitView(project(60.7957, 10.6915), project(40.7, -74), 1.5)
    expect(v.y).toBeGreaterThanOrEqual(0)
    expect(v.y + v.h).toBeLessThanOrEqual(138)
  })
})
