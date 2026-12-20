import {
  siExpress,
  siFigma,
  siHtml5,
  siJavascript,
  siMongodb,
  siMqtt,
  siNodedotjs,
  siPhp,
  siReact,
  siSanity,
  siSass,
  siSqlite,
  siSvelte,
  siTypescript,
} from 'simple-icons'
import type { Site } from '../data/types'
import { esc } from './escape'

interface Logo {
  /** The SVG drawing on a 24 x 24 grid, filled in the current colour. */
  svg: string
  /** Colour on hover: the brand's, or a light one where the brand's is too dark for the panel. */
  hover: string
  /** A logo that reads small (a wide, short one) can be drawn a little larger. */
  scale?: number
}

const path = (d: string) => `<path d="${d}"/>`
/** Adobe's apps aren't in Simple Icons (Adobe had them removed), so they get a letter tile in their style. */
const tile = (letters: string) =>
  `<rect x="2.5" y="2.5" width="19" height="19" rx="4.5" fill="none" stroke="currentColor" stroke-width="1.8"/><text x="12" y="16.2" text-anchor="middle" font-size="10.5" font-weight="800" font-family="Archivo Variable, system-ui, sans-serif">${letters}</text>`

/** Logos from Simple Icons (CC0) unless noted, drawn in the text colour; the brand colour shows on hover. */
const logos: Record<string, Logo> = {
  React: { svg: path(siReact.path), hover: `#${siReact.hex}` },
  'React Native': { svg: path(siReact.path), hover: `#${siReact.hex}` },
  TypeScript: { svg: path(siTypescript.path), hover: `#${siTypescript.hex}` },
  Svelte: { svg: path(siSvelte.path), hover: `#${siSvelte.hex}` },
  HTML: { svg: path(siHtml5.path), hover: `#${siHtml5.hex}` },
  SCSS: { svg: path(siSass.path), hover: `#${siSass.hex}` },
  JavaScript: { svg: path(siJavascript.path), hover: `#${siJavascript.hex}` },
  Node: { svg: path(siNodedotjs.path), hover: `#${siNodedotjs.hex}` },
  // Express and Sanity are near-black: a light hover instead.
  Express: { svg: path(siExpress.path), hover: 'var(--chalk)' },
  MongoDB: { svg: path(siMongodb.path), hover: `#${siMongodb.hex}` },
  // SQLite and MQTT are too dark for the panel: lighter versions of their colours.
  SQLite: { svg: path(siSqlite.path), hover: '#4fb3e0' },
  MQTT: { svg: path(siMqtt.path), hover: '#c964c9' },
  PHP: { svg: path(siPhp.path), hover: `#${siPhp.hex}`, scale: 1.25 },
  Sanity: { svg: path(siSanity.path), hover: '#f03e2f' },
  Figma: { svg: path(siFigma.path), hover: `#${siFigma.hex}` },
  Photoshop: { svg: tile('Ps'), hover: '#31a8ff' },
  'Premiere Pro': { svg: tile('Pr'), hover: '#9999ff' },
  InDesign: { svg: tile('Id'), hover: '#ff3366' },
  Illustrator: { svg: tile('Ai'), hover: '#ff9a00' },
  // No brand for this one: a puzzle piece.
  'Browser extensions': {
    svg: path(
      'M10 5V4a2 2 0 1 1 4 0v1h4a1 1 0 0 1 1 1v4h-1a2 2 0 1 0 0 4h1v4a1 1 0 0 1-1 1h-4v-1a2 2 0 1 0-4 0v1H6a1 1 0 0 1-1-1v-4h1a2 2 0 1 0 0-4H5V6a1 1 0 0 1 1-1z',
    ),
    hover: 'var(--blue-text)',
  },
}

/** Stack names as written in the projects → how the toolbox shows them. */
const displayName: Record<string, string> = {
  JS: 'JavaScript',
  WebExtensions: 'Browser extensions',
}

/** Tools used outside the projects listed here, with a line on what they're for. They go after the counted ones. */
const extras: { name: string; note: string }[] = [
  { name: 'Figma', note: 'Design and prototyping' },
  { name: 'Photoshop', note: 'Image editing' },
  { name: 'Illustrator', note: 'Logos and vector graphics' },
  { name: 'InDesign', note: 'Print and layout' },
  { name: 'Premiere Pro', note: 'Video editing' },
]

/** One drawer per group, in this order. A skill not listed here lands in the last drawer. */
const groups: { title: string; skills: string[] }[] = [
  { title: 'Frontend', skills: ['React', 'React Native', 'TypeScript', 'Svelte', 'HTML', 'SCSS', 'JavaScript', 'Browser extensions'] },
  { title: 'Backend', skills: ['Node', 'Express', 'MongoDB', 'SQLite', 'MQTT', 'PHP'] },
  { title: 'Other skills', skills: [] },
]

interface Skill {
  name: string
  projects: { name: string; slug: string }[]
  /** Index of the newest project using it (projects are listed newest first). */
  newest: number
  /** For a tool not in any project's stack: what it's for. */
  note?: string
}

/** Every skill in the projects' stacks, with the projects that use it, then the extra tools. */
export function collectSkills(site: Site): Skill[] {
  const byName = new Map<string, Skill>()
  site.projects.forEach((p, i) => {
    for (const raw of p.stack) {
      const name = displayName[raw] ?? raw
      const s = byName.get(name) ?? { name, projects: [], newest: i }
      s.projects.push({ name: p.name, slug: p.slug })
      byName.set(name, s)
    }
  })
  // Most-used first; on a tie, the one used most recently.
  const counted = [...byName.values()].sort((a, b) => b.projects.length - a.projects.length || a.newest - b.newest)
  const more = extras.filter(e => !byName.has(e.name)).map(e => ({ name: e.name, projects: [], newest: Infinity, note: e.note }))
  return [...counted, ...more]
}

/** One tool in its foam cutout: logo, name, the projects it was used on (each opens that project), and a count. */
function tool(s: Skill, i: number): string {
  const n = s.projects.length
  const logo = logos[s.name]
  const icon = logo
    ? `<svg class="tool-logo" viewBox="0 0 24 24" aria-hidden="true" focusable="false"${logo.scale ? ` style="--logo-scale:${logo.scale}"` : ''}>${logo.svg}</svg>`
    : '<span class="tool-logo"></span>'
  const where = n
    ? s.projects.map(p => `<a href="#p-${esc(p.slug)}" data-open="${esc(p.slug)}">${esc(p.name)}</a>`).join(', ')
    : esc(s.note ?? '')
  const count = n
    ? `<span class="tool-count"><span class="visually-hidden">Used in ${n} project${n === 1 ? '' : 's'}</span><span aria-hidden="true">${n}</span></span>`
    : ''
  // --i staggers the tools as the drawer opens.
  return `<li class="tool" style="--i:${i}${logo ? `;--brand:${logo.hover}` : ''}">
      ${icon}<span class="tool-text"><span class="tool-name">${esc(s.name)}</span><span class="tool-where">${where}</span></span>${count}
    </li>`
}

/**
 * A garage tool chest: one drawer per group (a native <details>, so it opens and closes
 * without JavaScript). The first drawer starts open.
 */
export function renderToolbox(site: Site): string {
  const skills = collectSkills(site)
  const last = groups.length - 1
  const filled = groups
    .map((g, gi) => ({
      title: g.title,
      tools: skills.filter(s => (gi === last ? !groups.slice(0, last).some(o => o.skills.includes(s.name)) : g.skills.includes(s.name))),
    }))
    .filter(g => g.tools.length)
  const drawers = filled
    .map(
      (g, i) => `<details class="drawer"${i === 0 ? ' open' : ''}>
      <summary class="drawer-front"><span class="plate">${esc(g.title)}</span><span class="handle" aria-hidden="true"></span><span class="drawer-count">${g.tools.length} tools</span></summary>
      <ul class="foam">${g.tools.map((t, i) => tool(t, i)).join('')}</ul>
    </details>`,
    )
    .join('')
  return `<section id="toolbox" class="toolbox" aria-labelledby="toolbox-h">
  <h2 id="toolbox-h">My Toolbox</h2>
  <p class="toolbox-intro">What my projects are built with.</p>
  <div class="chest">
    <div class="chest-top" aria-hidden="true"><span class="chest-badge">${esc(site.profile.name)} <b>#${site.profile.number}</b></span><span>${skills.length} tools</span></div>
    ${drawers}
  </div>
</section>`
}
