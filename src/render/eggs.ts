import { esc } from './escape'

/** "Ben Hughes-Tretnes" with the hyphen as a hidden easter egg (client/eggs.ts): click it. */
export function dashEgg(name: string): string {
  const i = name.indexOf('-')
  if (i < 0) return esc(name)
  return `${esc(name.slice(0, i))}<span class="egg-dash" data-egg="dash">-</span>${esc(name.slice(i + 1))}`
}
