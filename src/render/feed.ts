import { type Link, type Project, type Visual } from '../data/types'
import { renderCarousel } from './carousel'
import { esc } from './escape'
import { kindLabel, projectYear } from './tower'

const lapTrace = `<svg class="lap-trace" viewBox="0 0 600 200" preserveAspectRatio="none" role="img" aria-label="Illustration: two lap speed traces compared">
  <polyline class="ref" fill="none" points="0,166 50,146 100,76 150,46 200,52 250,122 300,188 350,170 400,96 450,46 500,38 550,114 600,150"/>
  <polyline class="cur" fill="none" points="0,160 50,140 100,62 150,34 200,42 250,112 300,180 350,160 400,82 450,34 500,28 550,102 600,140"/>
</svg>`

const play = `<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M5 3.2v9.6l7.6-4.8z" fill="currentColor"/></svg>`

function renderDemo(v: Extract<Visual, { kind: 'demo' }>): string {
  const [w, h] = v.size
  const src = esc(v.src)
  const p = v.poster
  return `<div class="visual visual--demo">
    <div class="demo" data-demo="${src}" data-w="${w}" data-h="${h}" data-title="${esc(v.label)}">
      <div class="demo-bar">
        <span class="demo-dots" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="demo-url">${esc(new URL(v.src).hostname)}</span>
        <a class="demo-open" href="${src}" target="_blank" rel="noopener">Open<span class="visually-hidden"> ${esc(v.label)} in a new tab</span></a>
      </div>
      <div class="demo-screen" style="aspect-ratio: ${w} / ${h}">
        <img src="${esc(p.src)}" alt="${esc(p.alt)}" width="${p.width}" height="${p.height}" loading="lazy" decoding="async">
        <a class="demo-play" href="${src}" rel="noopener">${play}<span>Run the live demo</span></a>
      </div>
    </div>${v.note ? `\n    <p class="demo-note">${esc(v.note)}</p>` : ''}
  </div>`
}

/** Screenshots open the project's main link, unless a screenshot has its own href. */
function renderVisual(v: Visual, name: string, href?: string): string {
  if (!v) return ''
  if (v.kind === 'lap-trace') return `<div class="visual">${lapTrace}</div>`
  if (v.kind === 'demo') return renderDemo(v)
  const shots = v.images.map(s => ({ ...s, href: s.href ?? href }))
  return `<div class="visual visual--shots">${renderCarousel(shots, `Screenshots of ${name}`)}</div>`
}

const arrow = `<svg class="title-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`

/** A link's address and text: a plain address shows as its site name ("gjoviktech.no"). */
export function linkParts(l: Link): { label: string; href: string } {
  if (typeof l !== 'string') return l
  let label = l
  try {
    label = new URL(l).hostname.replace(/^www\./, '')
  } catch {
    // Not a full address (no https://): show it as written.
  }
  return { label, href: l }
}

function renderProject(p: Project): string {
  const s = esc(p.slug)
  // The first link is the project's main one: the title and screenshots open it too.
  const main = p.links.length ? linkParts(p.links[0]).href : undefined
  const title = main
    ? `<a class="title-link" href="${esc(main)}" rel="noopener">${esc(p.name)}${arrow}</a>`
    : esc(p.name)
  const band = [kindLabel[p.kind], p.stack.join(', '), projectYear(p.year).short, ...(p.role ? [p.role] : [])]
    .map((b, i) => `<span${i === 2 ? ' data-step' : ''}>${esc(b)}</span>`)
    .join('')
  const features = p.features.length
    ? `<ul class="features">${p.features.map(f => `<li>${esc(f)}</li>`).join('')}</ul>`
    : ''
  const links = p.links.length
    ? `<p class="links">${p.links.map(linkParts).map(l => `<a href="${esc(l.href)}" rel="noopener">${esc(l.label)}</a>`).join('')}</p>`
    : ''
  return `<article class="project" id="p-${s}" data-slug="${s}" aria-labelledby="p-${s}-h">
  <header class="project-head">
    <h2 id="p-${s}-h">${title}</h2>
    <p class="desc">${esc(p.description)}</p>
    <p class="band">${band}</p>
  </header>
  ${renderVisual(p.visual, p.name, main)}${features}${links}
</article>`
}

export function renderFeed(projects: Project[]): string {
  return `<section id="feed" class="feed" aria-label="Project details">${projects.map(renderProject).join('')}</section>`
}
