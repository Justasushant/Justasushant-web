// Three continuous circles in two seconds. Use raw cursor vectors: clamped gaze
// coordinates and a narrow head hit area lose turns when the cursor goes around it.
export function createDizzyGesture() {
  let previous = null
  let turns = []
  const reset = () => { previous = null; turns = [] }
  return {
    reset,
    sample(x, y, time) {
      const radius = Math.hypot(x, y)
      if (radius < .055) { reset(); return false }
      turns = turns.filter(turn => time - turn.time <= 2000)
      const point = { x, y, time }
      if (!previous || time - previous.time > 300) { previous = point; turns = []; return false }
      if (Math.hypot(x - previous.x, y - previous.y) < .005) return false
      const angle = Math.atan2(previous.x * y - previous.y * x, previous.x * x + previous.y * y)
      previous = point
      // A jump across the face is not a circular movement.
      if (Math.abs(angle) > Math.PI / 2) { turns = []; return false }
      turns.push({ time, angle })
      const rotation = Math.abs(turns.reduce((sum, turn) => sum + turn.angle, 0))
      return turns.length >= 15 && time - turns[0].time >= 450 && rotation >= Math.PI * 5.5
    }
  }
}
