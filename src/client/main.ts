import { inject } from '@vercel/analytics'
import { initBar } from './bar'
import { initCarousel } from './carousel'
import { initClips } from './clip'
import { initCue } from './cue'
import { initDemo } from './demo'
import { armEggs } from './egg-hooks'
import { printPitBoard } from './podium'
import { initGlide } from './glide'
import { prefersReducedMotion, stepText } from './motion'
import { initSelection } from './selection'
import { startTicker } from './ticker/start'
import { initToolbox } from './toolbox'

// Visit counts in the Vercel dashboard: no cookies, no stored IPs.
inject()
printPitBoard()

function start() {
  initBar(window, document.querySelector<HTMLElement>('[data-bar]'))
  initCue(window, document)
  initSelection(document, {
    mobileQuery: matchMedia('(max-width: 859px)'),
    reduced: prefersReducedMotion(),
    onChange: slug => {
      // The new panel's readouts step in, the same grammar as the ticker.
      document.querySelectorAll<HTMLElement>(`#p-${slug} [data-step]`).forEach(el => {
        const text = el.textContent ?? ''
        el.textContent = ''
        stepText(el, text)
      })
    },
  })
  initCarousel(document, { reduced: prefersReducedMotion() })
  initClips(document)
  initGlide(document, { reduced: prefersReducedMotion() })
  initToolbox(document, { reduced: prefersReducedMotion() })
  initDemo(document, { inline: () => !matchMedia('(max-width: 699px)').matches })
  armEggs(document, { reduced: prefersReducedMotion() })
  startTicker()

  // The helmet drive on load is CSS. If animations never tick (a paused or hidden view),
  // finish it so the name is not left covered by the helmet.
  // The same for the hero buttons fading in after it.
  const hero = document.querySelector<HTMLElement>('.hero')
  if (hero && typeof hero.getAnimations === 'function') {
    setTimeout(() => hero.getAnimations({ subtree: true }).forEach(a => a.finish()), 2500)
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start)
else start()
