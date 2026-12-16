import { animate } from 'animejs'
import { about } from '../src/data/about'
import { site } from '../src/data/site'
import { renderAboutPage } from '../src/render/about/page'
import { initJourney } from '../src/client/about/journey'

vi.mock('animejs', () => ({ animate: vi.fn() }))
const animateMock = vi.mocked(animate)

let visible: (() => void)[] = []
const observe = (_el: Element, onVisible: () => void) => {
  visible.push(onVisible)
}

function setup(reduced = false) {
  document.body.innerHTML = renderAboutPage(about, site, '')
  visible = []
  animateMock.mockClear()
  return initJourney(document, { reduced, observe })
}
const activeIds = (sel: string) => [...document.querySelectorAll(`${sel}[data-active]`)].map(e => e.getAttribute('data-stop'))
const btn = (id: string) => document.querySelector<HTMLButtonElement>(`.stop-btn[data-stop="${id}"]`)!
const row = (id: string) => document.querySelector<HTMLElement>(`ol.stop-list li[data-stop="${id}"]`)!

test('the latest driven turn (Dyplink, T9) is highlighted by default on map and list', () => {
  const j = setup()
  expect(j.active()).toBe('dyplink')
  expect(activeIds('.stop-btn')).toEqual(['dyplink'])
  expect(activeIds('ol.stop-list li')).toEqual(['dyplink'])
})

test('hover, focus or click on a map stop highlights it and its list row', () => {
  setup()
  btn('vestnes').dispatchEvent(new MouseEvent('mouseenter'))
  expect(activeIds('.stop-btn')).toEqual(['vestnes'])
  expect(activeIds('ol.stop-list li')).toEqual(['vestnes'])
  btn('berlin').focus()
  expect(activeIds('.stop-btn')).toEqual(['berlin'])
  btn('india').click()
  expect(activeIds('ol.stop-list li')).toEqual(['india'])
})

test('hovering a list row highlights its map stop', () => {
  setup()
  row('ni').dispatchEvent(new MouseEvent('mouseenter'))
  expect(activeIds('.stop-btn')).toEqual(['ni'])
})

test('ArrowRight/ArrowDown and ArrowLeft/ArrowUp move focus through stops in route order and wrap', () => {
  setup()
  btn('ni').focus()
  const key = (k: string) => document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }))
  key('ArrowRight')
  expect(document.activeElement).toBe(btn('vestnes'))
  key('ArrowDown')
  expect(document.activeElement).toBe(btn('apprentice'))
  key('ArrowLeft')
  key('ArrowUp')
  expect(document.activeElement).toBe(btn('ni'))
  key('ArrowLeft')
  expect(document.activeElement).toBe(btn('unknown'))
  expect(activeIds('.stop-btn')).toEqual(['unknown'])
})

test('reduced: line shown drawn, animate never called', () => {
  setup(true)
  visible.forEach(f => f())
  const line = document.querySelector<SVGPathElement>('path.racing-line')!
  expect(line.style.strokeDashoffset === '' || line.style.strokeDashoffset === '0').toBe(true)
  expect(animateMock).not.toHaveBeenCalled()
})

test('not reduced: the line draws once, when the map becomes visible', () => {
  setup(false)
  expect(animateMock).not.toHaveBeenCalled()
  expect(visible.length).toBe(1)
  visible[0]()
  expect(animateMock).toHaveBeenCalledTimes(1)
  const params = animateMock.mock.calls[0][1] as Record<string, unknown>
  expect(params).toHaveProperty('strokeDashoffset')
  expect(params.duration).toBe(1200)
  visible[0]()
  expect(animateMock).toHaveBeenCalledTimes(1)
})

const tip = () => document.querySelector<HTMLElement>('.stop-tip')!
const tipText = () => [...tip().children].map(c => c.textContent).filter(Boolean).join(' ')

test('the tip is hidden until a stop is hovered, then shows that stop\'s turn, name, year and line', () => {
  setup()
  expect(tip().hidden).toBe(true)
  btn('vestnes').dispatchEvent(new MouseEvent('mouseenter'))
  expect(tip().hidden).toBe(false)
  const v = about.stops.find(s => s.id === 'vestnes')!
  expect(tipText()).toBe(`T2 ${v.name} ${v.year} ${v.line}`)
  expect(tip().style.left).toBe(btn('vestnes').style.left)
  btn('vestnes').dispatchEvent(new MouseEvent('mouseleave'))
  expect(tip().hidden).toBe(true)
})

test('clicking a stop pins its tip: it stays after the pointer leaves, until a click elsewhere', () => {
  const j = setup()
  btn('berlin').click()
  expect(j.pinned()).toBe('berlin')
  expect(btn('berlin').getAttribute('aria-expanded')).toBe('true')
  btn('berlin').dispatchEvent(new MouseEvent('mouseleave'))
  expect(tip().hidden).toBe(false)
  // Hovering another stop previews it; leaving goes back to the pinned one.
  btn('ni').dispatchEvent(new MouseEvent('mouseenter'))
  expect(tipText()).toMatch(/^T1 Ireland/)
  btn('ni').dispatchEvent(new MouseEvent('mouseleave'))
  expect(tipText()).toMatch(/^T6 Berlin/)
  document.body.click()
  expect(j.pinned()).toBeNull()
  expect(tip().hidden).toBe(true)
})

test('clicking the pinned stop again, or Escape, lets go of the tip', () => {
  const j = setup()
  btn('berlin').click()
  btn('berlin').click()
  expect(j.pinned()).toBeNull()
  expect(tip().hidden).toBe(true)
  btn('india').click()
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
  expect(j.pinned()).toBeNull()
  expect(tip().hidden).toBe(true)
})

test('the award stop\'s tip carries the trophy', () => {
  setup()
  btn('award').dispatchEvent(new MouseEvent('mouseenter'))
  expect(tip().querySelector('.tip-name svg.trophy')).not.toBeNull()
})

test('the stop list fills its left column first: half the stops per column', () => {
  setup()
  const list = document.querySelector<HTMLElement>('ol.stop-list')!
  expect(list.style.getPropertyValue('--rows')).toBe(String(Math.ceil(about.stops.length / 2)))
})
