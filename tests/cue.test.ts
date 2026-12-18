import { expect, test } from 'vitest'
import { REST, cueState, initCue } from '../src/client/cue'
import { site } from '../src/data/site'
import { renderPage } from '../src/render/page'

test('at the top the line is idle at its resting length (the CSS glide runs)', () => {
  expect(cueState(0, 800, 300)).toEqual({ idle: true, p: 0, len: REST, done: false })
})

test('scrolling stretches the line towards the heading and fills it, arriving at half a screen', () => {
  const steps = [50, 150, 250, 399].map(y => cueState(y, 800, 300))
  for (let i = 1; i < steps.length; i++) {
    expect(steps[i].p).toBeGreaterThan(steps[i - 1].p)
    expect(steps[i].len).toBeGreaterThanOrEqual(steps[i - 1].len)
  }
  expect(steps.every(s => !s.idle && !s.done)).toBe(true)
  const there = cueState(400, 800, 300)
  expect(there).toEqual({ idle: false, p: 1, len: 300, done: true })
  expect(cueState(3000, 800, 300).len).toBe(300)
})

test('the cue is a link down to the projects with a decorative line', () => {
  document.body.innerHTML = renderPage(site, '')
  initCue(window, document)
  const cue = document.querySelector<HTMLAnchorElement>('[data-cue]')!
  expect(cue.getAttribute('href')).toBe('#work')
  expect(cue.classList.contains('idle')).toBe(true)
  expect(cue.querySelector('.cue-line')!.getAttribute('aria-hidden')).toBe('true')
  expect(cue.querySelector('.cue-line .cue-tip')).not.toBeNull()
})
