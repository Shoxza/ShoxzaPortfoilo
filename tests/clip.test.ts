// @vitest-environment jsdom
import { expect, test } from 'vitest'
import { site } from '../src/data/site'
import { renderPage } from '../src/render/page'
import { initClips } from '../src/client/clip'

test('Ruff Rest: the video loads only once it is played, in place of its poster', () => {
  document.body.innerHTML = renderPage(site, '<svg></svg>')
  initClips(document)
  const project = document.querySelector('#p-ruff-rest')!
  expect(project.querySelectorAll('.carousel--tall li.slide')).toHaveLength(3)
  expect(project.querySelector('video')).toBeNull()
  const clip = project.querySelector('.clip')!
  const play = clip.querySelector<HTMLAnchorElement>('.demo-play')!
  // Without JS the button is a plain link to the file, and the poster never links to GitHub.
  expect(play.getAttribute('href')).toBe('/projects/ruff-rest-session.mp4')
  expect(clip.closest('.shot-link')).toBeNull()
  const alt = clip.querySelector('img')!.alt
  const click = new MouseEvent('click', { bubbles: true, cancelable: true })
  play.dispatchEvent(click)
  expect(click.defaultPrevented).toBe(true)
  const video = clip.querySelector('video')!
  expect(video.src).toMatch(/\/projects\/ruff-rest-session\.mp4$/)
  expect(video.controls).toBe(true)
  expect(video.ariaLabel).toBe(alt)
  expect(clip.querySelector('img')).toBeNull()
})
