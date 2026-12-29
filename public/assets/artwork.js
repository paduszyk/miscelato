/**
 * Original dimensions and painted bounds in pixels, keyed by artwork filename stem.
 *
 * @type {Record<string, [width: number, height: number, left: number, top: number, right: number, bottom: number]>}
 */
export const artworkBounds = {
  "irish-coffee": [627, 627, 167, 13, 537, 572],
  "bourbon-espresso-martini": [627, 627, 111, 38, 505, 576],
  "espresso-martini": [627, 627, 119, 19, 512, 597],
  "coffee-old-fashioned": [627, 627, 101, 43, 568, 552],
  "aperol-spritz": [290, 330, 77, 10, 243, 312],
  "basil-smash": [512, 494, 116, 22, 417, 470],
  beach: [297, 291, 57, 5, 210, 283],
  bellini: [268, 330, 75, 9, 178, 311],
  "bitter-gold": [290, 231, 60, 32, 243, 224],
  enzoni: [290, 263, 67, 25, 248, 247],
  garibaldi: [267, 291, 65, 5, 209, 282],
  gimlet: [290, 287, 52, 31, 264, 277],
  "grape-gimlet": [297, 263, 38, 17, 222, 247],
  "grape-smash": [268, 263, 41, 49, 225, 247],
  "limoncello-spritz": [267, 330, 56, 10, 219, 312],
  "lychee-martini": [297, 287, 29, 23, 254, 279],
  "mint-julep": [512, 502, 104, 15, 411, 486],
  mojito: [512, 494, 92, 6, 381, 482],
  "new-york-sour": [297, 231, 42, 32, 228, 223],
  orchard: [268, 231, 38, 10, 236, 221],
  "peach-enzoni": [267, 263, 41, 22, 232, 247],
  "pink-lady": [268, 287, 30, 12, 245, 278],
  "pisco-sour": [297, 330, 30, 76, 215, 303],
  screwdriver: [290, 291, 93, 8, 235, 279],
  sidecar: [267, 287, 29, 25, 241, 278],
  southside: [450, 540, 93, 27, 430, 508],
  sunrise: [268, 291, 64, 25, 196, 282],
  "whiskey-smash": [512, 502, 73, 50, 398, 468],
  "whiskey-sour": [267, 231, 37, 32, 219, 222],
  "bar-spoon": [519, 526, 45, 26, 463, 481],
  coupe: [627, 627, 150, 102, 486, 569],
  "dark-grapes": [512, 464, 64, 25, 411, 452],
  "fine-strainer": [519, 495, 36, 82, 491, 399],
  "green-grapes": [512, 489, 94, 65, 449, 449],
  hawthorne: [505, 495, 79, 52, 449, 467],
  highball: [627, 627, 219, 36, 470, 553],
  jigger: [505, 515, 150, 104, 369, 473],
  "lemon-twist": [512, 489, 63, 37, 418, 461],
  "lemon-wheel": [512, 583, 62, 106, 380, 507],
  liqueurs: [627, 627, 15, 11, 619, 584],
  muddler: [505, 526, 75, 42, 444, 482],
  "orange-peel": [512, 464, 112, 54, 416, 433],
  "orange-wedge": [512, 583, 150, 12, 416, 542],
  rocks: [627, 627, 163, 155, 524, 532],
  shaker: [519, 515, 140, 39, 361, 491],
  spirits: [627, 627, 39, 57, 609, 595],
  wine: [627, 627, 82, 33, 580, 577],
};

/**
 * Center the painting in a square and fit its longest side to 86% of the frame.
 *
 * @param {string} key - Artwork filename stem.
 * @returns {{scale: number, x: number, y: number}} CSS scale and translation fractions
 * of the image element. An unknown key yields unit scale and zero offsets.
 */
export function artworkLayout(key) {
  const bounds = artworkBounds[key];
  if (!bounds) return { scale: 1, x: 0, y: 0 };
  const [width, height, left, top, right, bottom] = bounds;
  const unit = 0.86 / Math.max(right - left, bottom - top);
  return {
    scale: Math.max(width, height) * unit,
    x: ((width - left - right) * unit) / 2,
    y: ((height - top - bottom) * unit) / 2,
  };
}
