/**
 * Videos among the screenshots (markup from render/carousel.ts). Nothing loads until asked:
 * "Play the video" swaps the poster for the video and starts it.
 */
export function initClips(root: Document | Element): void {
  root.querySelectorAll<HTMLAnchorElement>('.clip .demo-play').forEach(play =>
    play.addEventListener('click', e => {
      e.preventDefault()
      const clip = play.parentElement!
      const { src, alt } = clip.querySelector('img')!
      const video = document.createElement('video')
      // The poster stays up until the first frame is there.
      Object.assign(video, { src: play.href, poster: src, controls: true, autoplay: true, playsInline: true, ariaLabel: alt })
      clip.replaceChildren(video)
      video.focus()
    }),
  )
}
