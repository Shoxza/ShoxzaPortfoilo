import type { About } from '../../data/about'
import { renderCarousel } from '../carousel'
import { esc } from '../escape'
import { monacoSvg } from './monaco'
import { WORLD_LAND, WORLD_VIEWBOX, project } from './world'

function setup(a: About): string {
  const rows: [string, string][] = [
    ['Wheel', a.setup.wheel],
    ['Sims', a.setup.sims.join(', ')],
    ['Favourite track', a.setup.track],
  ]
  return `<section id="setup" class="toy" aria-labelledby="setup-h">
  <h2 id="setup-h">My setup</h2>
  <dl class="sheet">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
  <figure class="monaco-fig">${monacoSvg()}<figcaption class="monaco-cap"><p class="corner-name" aria-live="polite">${esc(a.setup.track)}</p><button class="corner-step" type="button">Next corner</button></figcaption></figure>
</section>`
}

/** The F1 logo is wide, so its icon gets a frame cropped to it instead of the 28 x 28 square. */
const F1_VIEWBOX = '0.5 10.25 27 7.5'

type League = About['tickets'][number]['league']

/** League logos for the stub's end (public/sports/, transparent WebP). A league without one gets its icon below. */
const leagueLogo: Partial<Record<League, { src: string; width: number; height: number }>> = {
  NBA: { src: '/sports/nba.webp', width: 54, height: 132 },
  Hockey: { src: '/sports/hockey-norway.webp', width: 132, height: 132 },
  MLB: { src: '/sports/mlb.webp', width: 180, height: 97 },
}

/** Small line icons for the stub, drawn in the stub's text colour (currentColor). */
const sportIcon: Partial<Record<League, string>> = {
  // The F1 logo (traced, without the TM), filled in the text colour.
  F1: '<path fill="currentColor" d="M9.35 10.75L22.4 10.81L19.89 13.23L9.32 13.26L8.08 13.89L4.54 17.25L1 17.25L6.57 11.75L7.69 11.11L9.32 10.78ZM23 10.75L27 10.78L20.55 17.22L16.62 17.25L22.97 10.78ZM10.11 13.56L19.49 13.62L17.25 15.83L10.56 15.83L9.78 16.16L8.63 17.25L5.36 17.25L8.51 14.11L9.17 13.74L10.08 13.59Z"/>',
  // Football (soccer ball).
  Football:
    '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><circle cx="14" cy="14" r="10"/><path d="M14 9.5l4.3 3.1-1.6 5h-5.4l-1.6-5z" fill="currentColor"/><path stroke-width="1.6" d="M14 9.5V4.5M18.3 12.6l4.6-1.6M16.7 17.6l2.9 4M11.3 17.6l-2.9 4M9.7 12.6l-4.6-1.6"/></g>',
}

function stubEnd(league: League): string {
  const logo = leagueLogo[league]
  if (logo) return `<img class="sport sport-logo" src="${esc(logo.src)}" alt="" width="${logo.width}" height="${logo.height}" loading="lazy" decoding="async">`
  return `<svg class="sport${league === 'F1' ? ' sport--wide' : ''}" viewBox="${league === 'F1' ? F1_VIEWBOX : '0 0 28 28'}" aria-hidden="true" focusable="false">${sportIcon[league] ?? ''}</svg>`
}

function tickets(a: About): string {
  const items = a.tickets
    .map(
      t => `<li><button class="ticket" type="button" aria-pressed="false"${t.egg ? ` data-egg="${t.egg}"` : ''} style="--c1:${t.colors[0]};--c2:${t.colors[1]}">
        <span class="front"><span class="stub-text"><strong>${esc(t.team)}</strong>${t.fact ? `<span>${esc(t.fact)}</span>` : ''}</span>${
        t.logo
          ? `<img class="team-logo" src="${esc(t.logo.src)}" alt="" width="${t.logo.width}" height="${t.logo.height}" loading="lazy" decoding="async">`
          : ''
      }<span class="stub-end">${stubEnd(t.league)}</span></span>
        <span class="back">${esc(t.league)}</span>
      </button></li>`,
    )
    .join('')
  return `<section id="tickets" class="toy" aria-labelledby="tickets-h">
  <h2 id="tickets-h">Teams I follow</h2>
  <ul class="stubs">${items}</ul>
</section>`
}

/** "Counter-Strike 2" → "CS", "League of Legends" → "LL": the stand-in when a game has no picture yet. */
export function initials(name: string): string {
  const words = name.split(/[\s-]+/).filter(w => /^[A-Z]/.test(w))
  return words.slice(0, 2).map(w => w[0].toUpperCase()).join('')
}

function games(a: About): string {
  const rows = a.games
    .map(g => {
      const pic = g.image
        ? `<img class="game-pic" src="${esc(g.image)}" alt="" width="48" height="48" loading="lazy" decoding="async"${g.egg ? ` data-egg="${g.egg}"` : ''}>`
        : `<span class="game-pic game-pic--none" aria-hidden="true">${esc(initials(g.name))}</span>`
      return `<li class="game">${pic}<span class="game-text"><strong>${esc(g.name)}</strong><span class="genre">${esc(g.genre)}</span></span></li>`
    })
    .join('')
  return `<section id="games" class="toy" aria-labelledby="games-h">
  <h2 id="games-h">Games I'm playing</h2>
  <ul class="games">${rows}</ul>
</section>`
}

function piper(a: About): string {
  if (!a.pet.photos.length) return ''
  return `<section id="piper" class="toy" aria-labelledby="piper-h">
  <h2 id="piper-h">${esc(a.pet.name)}, <span class="breed">${esc(a.pet.tagline)}</span></h2>
  ${renderCarousel(a.pet.photos, `Photos of ${a.pet.name}`, 'carousel--square')}
</section>`
}

/** Faint lines every 30° of latitude and longitude, like a chart behind the timing screen. */
function graticule(w: number, h: number): string {
  const d: string[] = []
  for (let x = 0; x <= w; x += 30) d.push(`M${x} 0V${h}`)
  for (let lat = 60; lat >= -30; lat -= 30) d.push(`M0 ${80 - lat}H${w}`)
  return d.join('')
}

function distance(a: About): string {
  const home = project(a.gjovik.lat, a.gjovik.lon)
  const { w, h } = WORLD_VIEWBOX
  // An LED dot-matrix world (worldmap.ts keeps dots and pins the same size on screen at any zoom).
  // The map fills the card's spare height; your pin, the route and the readout appear after the check.
  const pin = (cls: string, label: string, hidden: boolean) =>
    `<g class="pin ${cls}" data-x="${home.x}" data-y="${home.y}" transform="translate(${home.x} ${home.y})"${hidden ? ' visibility="hidden"' : ''}>
        <circle class="pulse" r="5"/><circle class="core" r="4"/><text class="pin-label" x="-10" y="3.5" text-anchor="end">${label}</text>
      </g>`
  return `<section id="distance" class="toy" aria-labelledby="distance-h">
  <h2 id="distance-h">How far are you from Gjøvik?</h2>
  <p class="note">Your location stays in your browser. Nothing is sent anywhere.</p>
  <button class="locate" type="button">Show my distance</button>
  <p class="distance-out" aria-live="polite"></p>
  <div class="world-wrap" role="region" aria-label="World map. Drag or use the arrow keys to move it; pinch, hold Ctrl and scroll, or use plus and minus to zoom.">
    <div class="map-ctrl">
      <button class="zoom-in" type="button" aria-label="Zoom in">+</button>
      <button class="zoom-out" type="button" aria-label="Zoom out">−</button>
      <button class="zoom-reset" type="button" aria-label="Reset the map view">⟲</button>
    </div>
    <svg class="world" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="World map with Gjøvik marked">
      <defs>
        <path id="land" d="${WORLD_LAND}"/>
        <pattern id="land-dots" patternUnits="userSpaceOnUse" width="1.6" height="1.6"><circle cx="0.8" cy="0.8" r="0.48"/></pattern>
      </defs>
      <path class="grid" d="${graticule(w, h)}"/>
      <use class="land-base" href="#land"/>
      <use class="land-dots" href="#land" fill="url(#land-dots)"/>
      <path class="route" d=""/>
      ${pin('pin--you', 'YOU', true)}
      ${pin('pin--home', 'GJØVIK', false)}
    </svg>
  </div>
  <dl class="readout" aria-hidden="true" hidden>
    <div><dt>Gap</dt><dd class="r-gap"></dd></div>
    <div><dt>Bearing</dt><dd class="r-brg"></dd></div>
  </dl>
</section>`
}

export function renderToys(a: About): string {
  return `<div class="toys">${setup(a)}${tickets(a)}${games(a)}${piper(a)}${distance(a)}</div>`
}
