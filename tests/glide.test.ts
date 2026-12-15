import { glideDuration, glideEase, initGlide } from '../src/client/glide'

test('glideEase starts at 0, ends at 1, is symmetric and never goes backwards', () => {
  expect(glideEase(0)).toBe(0)
  expect(glideEase(1)).toBe(1)
  expect(glideEase(0.5)).toBeCloseTo(0.5)
  expect(glideEase(0.25) + glideEase(0.75)).toBeCloseTo(1)
  let prev = 0
  for (let i = 1; i <= 100; i++) {
    const v = glideEase(i / 100)
    expect(v).toBeGreaterThanOrEqual(prev)
    prev = v
  }
})

test('glideDuration grows with distance within 650–1200 ms', () => {
  expect(glideDuration(50)).toBe(650)
  expect(glideDuration(800)).toBe(810)
  expect(glideDuration(-800)).toBe(810)
  expect(glideDuration(10000)).toBe(1200)
})

test('with reduced motion a glide link jumps straight to the target, focuses it and sets the hash', () => {
  document.body.innerHTML = '<a href="#work" data-glide>Go</a><section id="work">Projects</section>'
  const scrollTo = vi.fn()
  window.scrollTo = scrollTo as unknown as typeof window.scrollTo
  initGlide(document, { reduced: true })
  const link = document.querySelector('a')!
  const click = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 })
  link.dispatchEvent(click)
  expect(click.defaultPrevented).toBe(true)
  expect(scrollTo).toHaveBeenCalledTimes(1)
  expect(document.activeElement?.id).toBe('work')
  expect(location.hash).toBe('#work')
})

test('modified clicks are left to the browser', () => {
  document.body.innerHTML = '<a href="#work" data-glide>Go</a><section id="work"></section>'
  initGlide(document, { reduced: true })
  const click = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0, ctrlKey: true })
  document.querySelector('a')!.dispatchEvent(click)
  expect(click.defaultPrevented).toBe(false)
})
