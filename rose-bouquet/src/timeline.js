// All times in seconds from the start of the animation.
export const TIMELINE = {
  // growing
  stemLaunch: 0.2,     // first stem starts growing from the bottom
  launchSpread: 1.6,   // last stem starts this much later
  stemGrow: 4.8,       // time for a stem to reach its flower
  growSpread: 1.8,     // extra random growing time per stem
  budSwell: 1.2,       // bud grows at the stem tip
  ribbon: 8.4,         // ribbon bow ties the bouquet
  // blooming (petal by petal, outer petals first)
  openStart: 9.0,
  openSpread: 1.8,
  openDuration: 2.6,
  // the kiss
  kissStart: 16.0,     // dots start lifting off the roses
  kissSpread: 1.4,     // last dot lifts off this much later
  kissFlight: 2.8,     // flight time of one dot into the lips
  pucker: 21.0,        // lips pucker for a kiss
  hearts: 21.5,        // hearts and sparkles float out
  text: 22.3,          // "For you" fades in
  // ending
  holdUntil: 26.5,
  fadeDuration: 2.0,
  loop: 29.0,
}

export const LAYOUT = {
  center: [0, 0.55, 0],    // middle of the bouquet
  tie: [0, -1.55, 0.15],   // where the stems are tied with the ribbon
  bottom: -3.6,            // bottom of the stems
  lips: [0, 0.5, 2.2],     // centre of the kiss, in front of the bouquet
  lipsHalfWidth: 0.82,
}

export const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

export function fadeAt(t) {
  return 1 - smoothstep(TIMELINE.holdUntil, TIMELINE.holdUntil + TIMELINE.fadeDuration, t)
}
