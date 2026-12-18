import type { Site } from '../data/types'
import { renderHeader } from './header'

/** The top-down safety car, nose up: white body, dark glass, a light bar whose halves flash in turn.
 *  The smoke puffs sit behind the rear, so they trail the car as it spins. */
const safetyCar = `<svg class="lost-car" viewBox="-30 -24 60 66" focusable="false">
  <circle class="lost-puff" cx="-6" cy="28" r="9"/>
  <circle class="lost-puff" cx="6" cy="32" r="8"/>
  <circle class="lost-puff" cx="-2" cy="36" r="10"/>
  <circle class="lost-puff" cx="8" cy="26" r="7"/>
  <rect x="-11" y="-21" width="22" height="42" rx="8" fill="#ece8e1"/>
  <rect x="-8" y="-11" width="16" height="9" rx="2.5" fill="#1d2633"/>
  <rect x="-8" y="9" width="16" height="6" rx="2" fill="#1d2633" opacity=".7"/>
  <rect x="-11" y="-3" width="22" height="3" fill="#2a4f8f"/>
  <rect class="sc-lamp sc-lamp--a" x="-9" y="1" width="8.5" height="4" rx="1.5"/>
  <rect class="sc-lamp sc-lamp--b" x=".5" y="1" width="8.5" height="4" rx="1.5"/>
</svg>`

/**
 * "Oops, wrong corner": the safety car doing laps round the ring of the 0 in a big outlined
 * 404, laying tyre marks and smoke, and every few seconds the whole thing judders as if it clipped
 * a kerb. Everything inside the 0 is sized in em, so it stays on the ring at any font size.
 * Pure SVG and CSS (notfound.css); with reduced motion the car sits parked on its marks.
 */
export function renderNotFound(site: Site, helmetSvg: string): string {
  return `${renderHeader(site.profile, helmetSvg, 'notfound')}
<main id="lost" class="lost">
  <p class="lost-flag"><span aria-hidden="true"></span>Race control · Turn 404</p>
  <div class="lost-stage" aria-hidden="true">
    <div class="lost-404">4<span class="lost-0">0<span class="lost-hole">
      <svg class="lost-marks" viewBox="0 0 265 430" focusable="false">
        <g class="lost-worn"><ellipse class="lost-worn-a" cx="132.5" cy="215" rx="230" ry="266" pathLength="1000"/><ellipse class="lost-worn-a" cx="132.5" cy="215" rx="266" ry="302" pathLength="1000"/><ellipse class="lost-worn-b" cx="132.5" cy="215" rx="230" ry="266" pathLength="1000"/><ellipse class="lost-worn-b" cx="132.5" cy="215" rx="266" ry="302" pathLength="1000"/></g>
        <g class="lost-trail"><ellipse class="lost-trail-3" cx="132.5" cy="215" rx="230" ry="266" pathLength="1000"/><ellipse class="lost-trail-3" cx="132.5" cy="215" rx="266" ry="302" pathLength="1000"/><ellipse class="lost-trail-2" cx="132.5" cy="215" rx="230" ry="266" pathLength="1000"/><ellipse class="lost-trail-2" cx="132.5" cy="215" rx="266" ry="302" pathLength="1000"/><ellipse class="lost-trail-1" cx="132.5" cy="215" rx="230" ry="266" pathLength="1000"/><ellipse class="lost-trail-1" cx="132.5" cy="215" rx="266" ry="302" pathLength="1000"/></g>
      </svg>
      <span class="lost-x"><span class="lost-y"><span class="lost-spin">${safetyCar}</span></span></span>
    </span></span>4</div>
  </div>
  <h1 class="lost-title"><span class="visually-hidden">404: </span>Oops, wrong corner.</h1>
  <p class="lost-sub">The safety car found the page you wanted. It's doing donuts on it.</p>
  <div class="lost-cta">
    <a class="btn btn--primary" href="/">Back to the pits</a>
    <a class="btn btn--ghost" href="/#work">See projects</a>
  </div>
</main>`
}
