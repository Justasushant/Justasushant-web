// Five horizontal samples at five eye heights, including the original center portrait.
export const gazeGrid = [
  ['up-left', 'up-left-soft', 'up', 'up-right-soft', 'up-right'],
  [
    'high-left',
    'high-left-soft',
    'high-center',
    'high-right-soft',
    'high-right',
  ],
  ['left', 'left-soft', 'center', 'right-soft', 'right'],
  ['low-left', 'low-left-soft', 'low-center', 'low-right-soft', 'low-right'],
  ['down-left', 'down-left-soft', 'down-v2', 'down-right-soft', 'down-right'],
]
export const gazeDirections = gazeGrid
  .flat()
  .filter((name) => name !== 'center')
const clamp = (value) => Math.max(-1, Math.min(1, value))

// The four nearest images form a continuous blend; weights always sum to one.
export function gazeWeights(x, y) {
  const gx = (clamp(x) + 1) * 2,
    gy = (clamp(y) + 1) * 2
  const col = Math.min(3, Math.floor(gx)),
    row = Math.min(3, Math.floor(gy))
  const fx = gx - col,
    fy = gy - row
  return new Map([
    [gazeGrid[row][col], (1 - fx) * (1 - fy)],
    [gazeGrid[row][col + 1], fx * (1 - fy)],
    [gazeGrid[row + 1][col], (1 - fx) * fy],
    [gazeGrid[row + 1][col + 1], fx * fy],
  ])
}
