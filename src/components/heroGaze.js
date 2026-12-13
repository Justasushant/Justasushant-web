const rows = [
  ['up-left', 'up-left-soft', 'up', 'up-right-soft', 'up-right'],
  [null, 'up-mid-left', 'up-mid-center', 'up-mid-right', null],
  ['high-left', 'high-left-soft', 'high-center', 'high-right-soft', 'high-right'],
  [null, 'high-mid-left', 'high-mid-center', 'high-mid-right', null],
  ['left', 'left-soft', 'center', 'right-soft', 'right'],
  [null, 'low-mid-left', 'low-mid-center', 'low-mid-right', null],
  ['low-left', 'low-left-soft', 'low-center', 'low-right-soft', 'low-right'],
  [null, 'down-mid-left', 'down-mid-center', 'down-mid-right', null],
  ['down-left', 'down-left-soft', 'down-v2', 'down-right-soft', 'down-right'],
]

const poses = rows.flatMap((row, i) =>
  row.flatMap((name, j) => name ? [{ name, x: j / 2 - 1, y: i / 4 - 1 }] : []),
)
for (const [i, offset] of [-1, -0.5, 0, 0.5, 1].entries()) {
  poses.push(
    { name: 'up-fine-' + i, x: offset, y: -0.875 },
    { name: 'down-fine-' + i, x: offset, y: 0.875 },
    { name: 'left-fine-' + i, x: -0.75, y: offset },
    { name: 'right-fine-' + i, x: 0.75, y: offset },
  )
}

export const gazeDirections = poses.map(p => p.name).filter(name => name !== 'center')

// Smooth the coordinates in Hero, then display a single pair of eyes.
// A small dead band keeps pointer jitter from flipping adjacent poses.
export function closestGaze(x, y, ready, active) {
  let best = 'center'
  let distance = Infinity
  for (const pose of poses) {
    if (pose.name !== 'center' && !ready.has(pose.name)) continue
    const score = Math.hypot(x - pose.x, y - pose.y) - (pose.name === active ? 0.018 : 0)
    if (score < distance) {
      best = pose.name
      distance = score
    }
  }
  return best
}
