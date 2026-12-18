import { inject } from '@vercel/analytics'
import { initBar } from '../bar'
import { ageOn } from '../../render/about/age'
import { about } from '../../data/about'
import { prefersReducedMotion } from '../motion'
import { startTicker } from '../ticker/start'
import { initCarousel } from '../carousel'
import { armEggs } from '../egg-hooks'
import { printPitBoard } from '../podium'
import { initJourney } from './journey'
import { initWorldMap } from './worldmap'
import { initDistance, initMonaco, initTickets } from './toys'

// Visit counts in the Vercel dashboard: no cookies, no stored IPs.
inject()
printPitBoard()

function start() {
  initBar(window, document.querySelector<HTMLElement>('[data-bar]'))
  const reduced = prefersReducedMotion()
  initJourney(document, { reduced })
  initMonaco(document)
  initTickets(document)
  initCarousel(document, { reduced })
  initWorldMap(document)
  initDistance(document, about.gjovik, 'geolocation' in navigator ? navigator.geolocation : undefined)
  // The age is written at build time; keep it right if the site hasn't been rebuilt since a birthday.
  const age = document.querySelector<HTMLElement>('[data-born]')
  if (age) age.textContent = String(ageOn(age.dataset.born!, new Date()))
  armEggs(document, { reduced })
  startTicker()
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start)
else start()
