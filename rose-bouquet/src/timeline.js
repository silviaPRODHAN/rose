// All times in seconds from the start of the animation.
// Measured from the reel (its animation starts ~11s into the recording).
export const TIMELINE = {
  budLaunch: 0.2,     // first buds start moving out from the centre
  budSpread: 5.5,     // last bud starts this much later
  budTravel: 3.5,     // how long a bud takes to reach its place
  stemGrow: 9.5,      // column finishes growing down to the bottom
  openStart: 9.6,     // first roses start opening
  openSpread: 1.4,    // last rose starts opening this much later
  openDuration: 2.2,  // how long one rose takes to open
  holdUntil: 19.0,    // full bouquet stays on screen until here
  fadeDuration: 1.5,  // fade to black
  loop: 21.0,         // then start again
}

// Layout, in world units (camera sees about 4 wide x 7 tall).
export const LAYOUT = {
  center: [0, 0.32, 0],        // middle of the round bouquet
  radii: [1.55, 1.52, 1.0],   // where rose centres sit
  columnTop: [0, -1.35, 0],   // where the stem bundle meets the bouquet
  columnBottom: -3.8,
}
