import type { Site } from '../data/types'
import { renderHeader } from './header'

/** The top-down safety car: white body, dark glass, a light bar whose two halves flash in turn. */
const safetyCar = `<g class="sc-car">
  <rect x="-11" y="-21" width="22" height="42" rx="8" fill="#ece8e1"/>
  <rect x="-8" y="-11" width="16" height="9" rx="2.5" fill="#1d2633"/>
  <rect x="-8" y="9" width="16" height="6" rx="2" fill="#1d2633" opacity=".7"/>
  <rect x="-11" y="-3" width="22" height="3" fill="#2a4f8f"/>
  <rect class="sc-lamp sc-lamp--a" x="-9" y="1" width="8.5" height="4" rx="1.5"/>
  <rect class="sc-lamp sc-lamp--b" x=".5" y="1" width="8.5" height="4" rx="1.5"/>
</g>`

/**
 * "Oops, wrong corner": the safety car doing donuts in the 0 of a big outlined 404, laying tyre
 * marks and smoke, and every few seconds the whole thing judders as if it clipped a kerb.
 * Pure SVG and CSS (notfound.css); with reduced motion the car sits parked on its marks.
 */
export function renderNotFound(site: Site, helmetSvg: string): string {
  return `${renderHeader(site.profile, helmetSvg, 'notfound')}
<main id="lost" class="lost">
  <p class="lost-flag"><span aria-hidden="true"></span>Race control · Turn 404</p>
  <div class="lost-stage" aria-hidden="true">
    <div class="lost-404">4<span class="lost-0">0<svg class="lost-donut" viewBox="0 0 300 300" focusable="false">
      <circle class="lost-mark" cx="150" cy="150" r="98"/>
      <circle class="lost-mark lost-mark--2" cx="150" cy="150" r="84"/>
      <circle class="lost-mark lost-mark--3" cx="150" cy="150" r="91"/>
      <g class="lost-orbit">
        <g transform="translate(150 59)">
          <circle class="lost-puff" cx="-30" cy="14" r="14"/>
          <circle class="lost-puff" cx="-40" cy="4" r="11"/>
          <circle class="lost-puff" cx="-28" cy="-8" r="12"/>
          <circle class="lost-puff" cx="-44" cy="18" r="10"/>
          <g class="lost-slide"><g transform="rotate(-72) scale(1.45)">${safetyCar}</g></g>
        </g>
      </g>
    </svg></span>4</div>
  </div>
  <h1 class="lost-title"><span class="visually-hidden">404: </span>Oops, wrong corner.</h1>
  <p class="lost-sub">The safety car found the page you wanted. It's doing donuts on it.</p>
  <div class="lost-cta">
    <a class="btn btn--primary" href="/">Back to the pits</a>
    <a class="btn btn--ghost" href="/#work">See projects</a>
  </div>
</main>`
}
