// Animated sprite strip: a window one frame wide, with the whole strip inside it sliding
// left one frame at a time. No CSS variables in keyframes or timing functions, so every
// browser (Safari included) steps cleanly from frame to frame instead of sliding.
// Docs: docs/modules/farm-scene.md

/**
 * @param {string} src      strip image (frames side by side)
 * @param {number} frames   number of frames in the strip
 * @param {number} w, h     size of ONE frame on screen (px)
 * @param {number} fps      frames per second
 * @param {number} delay    seconds (negative = start mid-cycle)
 */
export default function Sprite({ src, frames = 1, w, h, fps = 6, delay = 0, className = '', label }) {
  const animate = frames > 1
  const style = animate
    ? { animationDuration: `${frames / fps}s`, animationDelay: `${delay}s` }
    : undefined
  return (
    <span className={`sprite ${className}`} style={{ width: w, height: h }} role={label ? 'img' : undefined} aria-label={label}>
      <img
        className={animate ? `sprite__strip sprite__strip--${frames}` : 'sprite__strip'}
        src={src}
        alt=""
        draggable="false"
        style={{ height: h, ...style }}
      />
    </span>
  )
}
