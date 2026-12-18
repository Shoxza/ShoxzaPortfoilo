import type { Profile } from '../data/types'
import { esc } from './escape'
import { dashEgg } from './eggs'

export type Page = 'home' | 'about' | 'notfound'

const downloadIcon =
  '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 2.5v7M4.75 6.5 8 9.75l3.25-3.25M3 13h10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'

/** Same four links on both pages; on About they point back to the main page's sections.
 *  With a CV set, a small CV download button ends the row. */
export function renderNav(page: Page, cv?: string): string {
  const base = page === 'home' ? '' : '/'
  const links: [string, string][] = [
    ['Work', `${base}#work`],
    ['Volunteering', `${base}#voluntary`],
    ['About', '/about'],
    ['Contact', `${base}#contact`],
  ]
  return `<nav class="nav" aria-label="Sections">${links
    // Volunteering is left out of the row on phones (CSS), so the CV button has room; the section is still on the page.
    .map(
      ([label, href]) =>
        `<a href="${href}"${label === 'Volunteering' ? ' class="nav-wide"' : ''}${page === 'about' && label === 'About' ? ' aria-current="page"' : ''}>${label}</a>`,
    )
    .join('')}${
    cv ? `<a class="nav-cv" href="${esc(cv)}" download aria-label="Download CV">${downloadIcon}<span>CV</span></a>` : ''
  }</nav>`
}

/**
 * The bar at the top of both pages: brand and nav. It sticks to the top; bar.ts hides it while
 * you scroll down and brings it back as soon as you scroll up.
 */
function renderBar(p: Profile, helmetSvg: string, page: Page): string {
  // Home already has the full helmet inline in the hero, so the bar reuses it with <use>
  // instead of shipping it twice. The home brand only shows once you've scrolled.
  const helmet =
    page === 'home' ? '<svg viewBox="0 0 705 568" aria-hidden="true" focusable="false"><use href="#helmet"/></svg>' : helmetSvg
  const brand =
    page === 'home'
      ? `<a class="brand brand--home" href="#top" aria-label="Shoxza, back to top">`
      : `<a class="brand" href="/" aria-label="Shoxza, home">`
  return `<header class="bar" data-bar>
  <div class="bar-in">
    ${brand}<span class="helmet">${helmet}</span><span class="brand-name">${esc(p.handle)}</span></a>
    ${renderNav(page, p.cv)}
  </div>
</header>`
}

const arrow = (dir: 'down' | 'right') =>
  `<svg class="btn-arrow btn-arrow--${dir}" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="${
    dir === 'down' ? 'M8 2.5v10M3.5 8.5 8 13l4.5-4.5' : 'M2.5 8h10M8.5 3.5 13 8l-4.5 4.5'
  }" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`

export function renderHeader(p: Profile, helmetSvg: string, page: Page): string {
  if (page === 'about' || page === 'notfound') {
    return `<a class="skip" href="#${page === 'about' ? 'about' : 'lost'}">Skip to content</a>
${renderBar(p, helmetSvg, page)}`
  }
  return `<a class="skip" href="#work">Skip to projects</a>
${renderBar(p, helmetSvg, 'home')}
<div class="top" id="top">
  <div class="hero">
    <div class="id">
      <div class="id-text">
        <p class="num">#${p.number}<span class="real-name">${dashEgg(p.name)}</span></p>
        <h1 id="name" class="name">${esc(p.handle)}</h1>
        <p class="tagline">${esc(p.tagline)}</p>
      </div>
      <div class="helmet">${helmetSvg}</div>
    </div>
    <p class="who"><span class="where">${esc(p.location)}</span></p>
    <p class="pitch">${esc(p.pitch)}</p>
    <div class="cta">
      <a class="btn btn--primary" href="#work" data-glide>See projects${arrow('down')}</a>
      <a class="btn btn--ghost" href="/about">About me${arrow('right')}</a>
    </div>
  </div>
  <a class="scroll-cue idle" href="#work" data-glide data-cue><span>Projects</span><span class="cue-line" aria-hidden="true"><span class="cue-track"></span><span class="cue-fill"></span><span class="cue-tip"></span></span><svg class="cue-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3.5 6 8 10.5 12.5 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
</div>`
}
