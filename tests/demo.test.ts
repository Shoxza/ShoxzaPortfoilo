// @vitest-environment jsdom
import { expect, test } from 'vitest'
import { site } from '../src/data/site'
import { renderPage } from '../src/render/page'
import { initDemo } from '../src/client/demo'

test('Run the live demo swaps the poster for the demo, scaled to the window', () => {
  document.body.innerHTML = renderPage(site, '<svg></svg>')
  initDemo(document)
  const screen = document.querySelector<HTMLElement>('#p-raceassistant .demo-screen')!
  Object.defineProperty(screen, 'clientWidth', { value: 800 })
  const play = screen.querySelector<HTMLAnchorElement>('.demo-play')!
  const click = new MouseEvent('click', { bubbles: true, cancelable: true })
  play.dispatchEvent(click)
  expect(click.defaultPrevented).toBe(true)
  const frame = screen.querySelector('iframe')!
  expect(frame.getAttribute('src')).toBe('https://race-assistant-eta.vercel.app/')
  expect(frame.getAttribute('title')).toBe('RaceAssistant live demo')
  expect(frame.getAttribute('width')).toBe('1600')
  expect(frame.style.transform).toBe('scale(0.5)')
  expect(screen.querySelector('img')).toBeNull()
})

test('on a phone the button just opens the demo, which has its own phone layout', () => {
  document.body.innerHTML = renderPage(site, '<svg></svg>')
  initDemo(document, { inline: () => false })
  const play = document.querySelector<HTMLAnchorElement>('#p-raceassistant .demo-play')!
  const click = new MouseEvent('click', { bubbles: true, cancelable: true })
  play.dispatchEvent(click)
  expect(click.defaultPrevented).toBe(false)
  expect(document.querySelector('#p-raceassistant iframe')).toBeNull()
})
