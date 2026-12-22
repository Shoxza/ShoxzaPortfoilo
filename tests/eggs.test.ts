// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { BRIGHT_MS, MISINPUT, REACTION, THUNDER, VERSTAPPEN, initEggs } from '../src/client/eggs'
import { armEggs } from '../src/client/egg-hooks'
import { SOURCE, printPitBoard } from '../src/client/podium'
import { dashEgg } from '../src/render/eggs'

beforeEach(() => {
  vi.useFakeTimers()
  document.documentElement.className = ''
  document.body.innerHTML = `
    <p>Ben Hughes${'<span class="egg-dash" data-egg="dash">-</span>'}Tretnes</p>
    <img data-egg="league"><img data-egg="f1"><img data-egg="me"><button data-egg="thunder"></button><button data-egg="max"></button>`
})
afterEach(() => vi.useRealTimers())

test('the hyphen in the name is the egg, and the rest is escaped', () => {
  expect(dashEgg('Ben Hughes-Tretnes')).toBe('Ben Hughes<span class="egg-dash" data-egg="dash">-</span>Tretnes')
  expect(dashEgg('A<b')).toBe('A&lt;b')
})

test('the console: the race result first (me if you hire me, me, then the reader), then the source link', () => {
  const out = { log: vi.fn(), table: vi.fn() }
  const order: string[] = []
  out.table.mockImplementation(() => order.push('table'))
  out.log.mockImplementation(() => order.push('log'))
  printPitBoard(out)
  expect(order).toEqual(['table', 'log'])
  expect(out.log.mock.calls[0][0]).toContain(SOURCE)
  const board = out.table.mock.calls[0][0]
  expect(Object.keys(board)).toEqual(['P1', 'P2', 'P3'])
  expect(board.P1).toMatchObject({ Driver: 'Ben Hughes-Tretnes', Note: 'If you hire me' })
  expect(board.P2.Driver).toBe('Ben Hughes-Tretnes')
  expect(board.P3.Driver).toBe('You')
})

test('League: five quick clicks light the page up for 5 seconds; four do nothing', () => {
  initEggs(document, { reduced: true })
  const league = document.querySelector('[data-egg="league"]') as HTMLElement
  for (let i = 0; i < 4; i++) league.click()
  expect(document.documentElement.classList.contains('egg-bright')).toBe(false)
  league.click()
  expect(document.documentElement.classList.contains('egg-bright')).toBe(true)
  vi.advanceTimersByTime(BRIGHT_MS - 1)
  expect(document.documentElement.classList.contains('egg-bright')).toBe(true)
  vi.advanceTimersByTime(1)
  expect(document.documentElement.classList.contains('egg-bright')).toBe(false)
})

test('League: slow clicks start the count again', () => {
  initEggs(document, { reduced: true })
  const league = document.querySelector('[data-egg="league"]') as HTMLElement
  for (let i = 0; i < 4; i++) league.click()
  vi.advanceTimersByTime(2000)
  league.click()
  expect(document.documentElement.classList.contains('egg-bright')).toBe(false)
})

test('the hyphen shouts on the third quick click, then the toast goes away', () => {
  initEggs(document, { reduced: true })
  const dash = document.querySelector('[data-egg="dash"]') as HTMLElement
  dash.click()
  dash.click()
  expect(document.querySelector('.egg-toast')).toBeNull()
  dash.click()
  const toast = document.querySelector('.egg-toast')!
  expect(toast.textContent).toBe(MISINPUT)
  expect(toast.classList.contains('show')).toBe(true)
  vi.advanceTimersByTime(3200)
  expect(toast.classList.contains('show')).toBe(false)
})

test('F1 26 pops up the reaction picture, once, and a click closes it', () => {
  initEggs(document, { reduced: true })
  const f1 = document.querySelector('[data-egg="f1"]') as HTMLElement
  f1.click()
  f1.click()
  expect(document.querySelectorAll('.egg-pop')).toHaveLength(1)
  expect(document.querySelector('.egg-pop img')!.getAttribute('src')).toBe(REACTION)
  ;(document.querySelector('.egg-pop') as HTMLElement).click()
  expect(document.querySelector('.egg-pop')).toBeNull()
})

test('the portrait says "You picked me?! That means you should hire me now." in the console', () => {
  const log = vi.fn()
  initEggs(document, { reduced: true, log })
  ;(document.querySelector('[data-egg="me"]') as HTMLElement).click()
  expect(log.mock.calls[0][0]).toContain('You picked me?!')
  expect(log.mock.calls[0][0]).toContain('That means you should hire me now.')
})

test('the eggs load on the first click, and that click still counts', async () => {
  vi.useRealTimers()
  armEggs(document, { reduced: true })
  const dash = document.querySelector('[data-egg="dash"]') as HTMLElement
  dash.click()
  await new Promise(r => setTimeout(r, 50))
  expect(document.querySelector('.egg-toast')).toBeNull()
  dash.click()
  dash.click()
  await vi.waitFor(() => expect(document.querySelector('.egg-toast')?.textContent).toBe(MISINPUT))
})

test('OKC Thunder: five quick clicks pop up the highlight; four do nothing', () => {
  initEggs(document, { reduced: true })
  const thunder = document.querySelector('[data-egg="thunder"]') as HTMLElement
  for (let i = 0; i < 4; i++) thunder.click()
  expect(document.querySelector('.egg-pop')).toBeNull()
  thunder.click()
  expect(document.querySelector('.egg-pop img')!.getAttribute('src')).toBe(THUNDER)
  vi.advanceTimersByTime(5000)
  expect(document.querySelector('.egg-pop')).toBeNull()
})

test('Red Bull: three quick clicks play the Verstappen clip; two do nothing, and it closes when it ends', () => {
  const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
  initEggs(document, { reduced: true })
  const max = document.querySelector('[data-egg="max"]') as HTMLElement
  max.click()
  max.click()
  expect(document.querySelector('.egg-pop')).toBeNull()
  max.click()
  const video = document.querySelector('.egg-pop video') as HTMLVideoElement
  expect(video.getAttribute('src')).toBe(VERSTAPPEN)
  expect(video.muted).toBe(false)
  expect(play).toHaveBeenCalledTimes(1)
  video.dispatchEvent(new Event('ended'))
  expect(document.querySelector('.egg-pop')).toBeNull()
  play.mockRestore()
})

test('Red Bull: if the browser blocks sound, the clip plays muted', async () => {
  const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockRejectedValueOnce(new DOMException('', 'NotAllowedError')).mockResolvedValue()
  initEggs(document, { reduced: true })
  const max = document.querySelector('[data-egg="max"]') as HTMLElement
  for (let i = 0; i < 3; i++) max.click()
  await vi.advanceTimersByTimeAsync(0)
  expect((document.querySelector('.egg-pop video') as HTMLVideoElement).muted).toBe(true)
  expect(play).toHaveBeenCalledTimes(2)
  play.mockRestore()
})

test("the replayed first click doesn't run the egg's other click handlers twice", async () => {
  vi.useRealTimers()
  const thunder = document.querySelector('[data-egg="thunder"]') as HTMLElement
  let flips = 0
  thunder.addEventListener('click', () => flips++)
  armEggs(document, { reduced: true })
  thunder.click()
  await new Promise(r => setTimeout(r, 50))
  for (let i = 0; i < 4; i++) thunder.click()
  expect(flips).toBe(5)
  await vi.waitFor(() => expect(document.querySelector('.egg-pop img')?.getAttribute('src')).toBe(THUNDER))
})
