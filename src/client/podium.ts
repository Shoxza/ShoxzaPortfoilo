/** For anyone who opens dev tools: the race result first, then a thank-you with the source link. */

export const SOURCE = 'https://github.com/Shoxza/ShoxzaPortfoilo'

type Out = Pick<Console, 'log' | 'table'>

export function printPitBoard(out: Out = console): void {
  out.table({
    P1: { Driver: 'Ben Hughes-Tretnes', Gap: 'Leader', Note: 'If you hire me' },
    P2: { Driver: 'Ben Hughes-Tretnes', Gap: '+1 hire', Note: 'Right now' },
    P3: { Driver: 'You', Gap: '+1 lap', Note: 'For checking under the hood' },
  })
  out.log(
    `%c🏁 Thanks for checking under the hood!%c\nThe full source code is on GitHub: ${SOURCE}\nWant to make that P1 official? Get in touch at https://www.shoxza.no/#contact`,
    'background:#f2c14e;color:#161513;font-weight:800;padding:2px 8px;border-radius:3px',
    'color:inherit',
  )
}
