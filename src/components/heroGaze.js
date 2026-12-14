// Five horizontal samples at nine eye heights. Paired edge anchors interpolate
// existing poses while twelve new images refine the central vertical gaze.
export const gazeGrid = [
  ['up-left', 'up-left-soft', 'up', 'up-right-soft', 'up-right'],
  [['up-left','high-left'], 'up-mid-left', 'up-mid-center', 'up-mid-right', ['up-right','high-right']],
  [
    'high-left',
    'high-left-soft',
    'high-center',
    'high-right-soft',
    'high-right',
  ],
  [['high-left','left'], 'high-mid-left', 'high-mid-center', 'high-mid-right', ['high-right','right']],
  ['left', 'left-soft', 'center', 'right-soft', 'right'],
  [['left','low-left'], 'low-mid-left', 'low-mid-center', 'low-mid-right', ['right','low-right']],
  ['low-left', 'low-left-soft', 'low-center', 'low-right-soft', 'low-right'],
  [['low-left','down-left'], 'down-mid-left', 'down-mid-center', 'down-mid-right', ['low-right','down-right']],
  ['down-left', 'down-left-soft', 'down-v2', 'down-right-soft', 'down-right'],
]
export const gazeDirections = [...new Set(gazeGrid.flat(2))].filter(name => name !== 'center')
const clamp = (value) => Math.max(-1, Math.min(1, value))

// Interpolate the four nearest anchors. Virtual edge anchors distribute their
// weight across the adjacent original images; every blend still sums to one.
export function gazeWeights(x, y) {
  const gx = (clamp(x) + 1) * 2,
    gy = (clamp(y) + 1) * 4
  const col = Math.min(3, Math.floor(gx)),
    row = Math.min(7, Math.floor(gy))
  const fx = gx - col,
    fy = gy - row
  const weights = new Map()
  const add = (anchor, weight) => {
    const images = Array.isArray(anchor) ? anchor : [anchor]
    for (const image of images) weights.set(image, (weights.get(image) || 0) + weight / images.length)
  }
  add(gazeGrid[row][col], (1 - fx) * (1 - fy))
  add(gazeGrid[row][col + 1], fx * (1 - fy))
  add(gazeGrid[row + 1][col], (1 - fx) * fy)
  add(gazeGrid[row + 1][col + 1], fx * fy)
  return weights
}
