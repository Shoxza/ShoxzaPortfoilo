import { inject } from '@vercel/analytics'
import { initBar } from './bar'
import { printPitBoard } from './podium'

// Counts visits to missing pages too, so broken links show up in the Vercel dashboard.
inject()
printPitBoard()

function start() {
  initBar(window, document.querySelector<HTMLElement>('[data-bar]'))
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start)
else start()
