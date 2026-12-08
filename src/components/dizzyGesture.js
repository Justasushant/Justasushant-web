// Count substantial gaze turns in a short rolling window, rather than raw mouse events.
// Slow exploration, stationary jitter, and moving across the page once should not trigger it.
export function createDizzyGesture() {
  let previous = null
  let turns = []
  return {
    reset() { previous = null; turns = [] },
    sample(x, y, time) {
      turns = turns.filter(turn => time - turn.time < 2200)
      if (!previous) { previous = { x, y, time }; return false }
      if (time - previous.time > 500) { previous = { x, y, time }; turns = []; return false }
      const distance = Math.hypot(x - previous.x, y - previous.y)
      if (distance < .42) return false
      const angle = Math.atan2(y, x)
      const oldAngle = Math.atan2(previous.y, previous.x)
      const rotation = Math.abs(Math.atan2(Math.sin(angle - oldAngle), Math.cos(angle - oldAngle)))
      turns.push({ time, distance, rotation })
      previous = { x, y, time }
      return turns.length >= 8 && turns.reduce((sum, turn) => sum + turn.distance, 0) > 7 && turns.reduce((sum, turn) => sum + turn.rotation, 0) > Math.PI * 3
    }
  }
}
