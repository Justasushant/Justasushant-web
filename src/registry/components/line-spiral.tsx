import { useEffect, useRef, type HTMLAttributes } from 'react'

// Thin spiral lines winding into a dark centre, seen at a tilt. Light runs
// along each line like a comet, with its own length and pace.
const VERTEX = `#version 300 es
layout(location = 0) in vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }`
const FRAGMENT = `#version 300 es
precision highp float;
out vec4 result;
uniform vec2 uSize;
uniform float uTime;
uniform vec3 uMouse; // x, y, how present it is
uniform vec3 uClick; // x, y, seconds since the click
uniform vec3 uBackground;
uniform vec3 uColors[6];
uniform float uCount;
uniform float uLines, uLayers, uTwist, uSpin, uTilt, uGlow, uGrain;
const float TURN = 6.2831853;
float hash(vec2 p) {
  p = fract(p * vec2(127.13, 311.71));
  p += dot(p, p + 37.37);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
vec3 pick(float n) {
  int at = int(floor(fract(n) * uCount));
  for (int i = 0; i < 6; i++) if (i == at) return uColors[i];
  return uColors[0];
}
void main() {
  float unit = min(uSize.x, uSize.y);
  vec2 pos = (gl_FragCoord.xy - 0.5 * uSize) / unit;
  vec2 lean = (uMouse.xy - 0.5) * uMouse.z;
  float near = uMouse.z * exp(-pow(length((gl_FragCoord.xy / uSize - uMouse.xy) * uSize / unit) * 3.2, 2.0));
  float ripple = length((gl_FragCoord.xy / uSize - uClick.xy) * uSize / unit) - uClick.z * 0.9;
  float flash = exp(-pow(ripple / 0.09, 2.0)) * max(0.0, 1.0 - uClick.z / 1.6);
  // Look at the disc from an angle instead of straight on
  mat2 turn = mat2(cos(0.42), -sin(0.42), sin(0.42), cos(0.42));
  pos = turn * pos;
  pos.y /= 1.0 - uTilt * 0.6;
  lean = turn * lean;
  vec3 light = vec3(0.0);
  for (int i = 0; i < 4; i++) {
    float k = float(i);
    if (k >= uLayers) break;
    // Layers sit at different depths, so they slide apart as the cursor moves
    vec2 q = pos - lean * (0.03 + 0.055 * k) * (k > 0.5 ? 1.0 : -1.0);
    float r = length(q) + 0.0001;
    float deep = log(r);
    float wind = uLines * uTwist * 0.42;
    float s = atan(q.y, q.x) / TURN * uLines + deep * wind + uTime * uSpin * uLines * 0.16 + k * 0.37;
    float id = mod(floor(s), uLines) + k * 17.0;
    float a = hash(vec2(id, 1.7)), b = hash(vec2(id, 8.3));
    // How far this pixel is from the middle of the line, in screen units
    float slope = length(vec2(uLines / TURN, wind)) / r;
    float off = abs(fract(s) - 0.5) / slope;
    float width = 0.0012 + r * 0.0062 * (0.4 + 0.9 * b);
    float core = smoothstep(width, width * 0.25, off);
    float halo = pow(width / (off + width), 1.7) * smoothstep(0.5, 0.2, abs(fract(s) - 0.5));
    // The comet: a bright head and a long tail that runs outwards
    float run = fract(a * 9.0 + deep * (0.42 + 0.25 * b) - uTime * (0.1 + 0.09 * a));
    float comet = pow(run, 1.9) * smoothstep(1.0, 0.94, run);
    float power = 0.035 + 1.55 * comet + near * 0.55 + flash * 1.5;
    vec3 tint = pick(a + 0.13 * k);
    tint = mix(tint, vec3(1.0, 0.97, 0.9), smoothstep(0.55, 1.5, power) * core * 0.75);
    light += tint * (core + halo * 1.15 * uGlow) * power * smoothstep(0.035, 0.3, r) * (1.0 - 0.2 * k);
  }
  light *= 1.0 - 0.35 * smoothstep(0.5, 1.15, length(pos));
  vec3 col = uBackground + light;
  col += (hash(gl_FragCoord.xy + fract(uTime) * 53.0) - 0.5) * uGrain * (0.12 + light);
  result = vec4(col, 1.0);
}`

const rgb = (hex: string) => {
  const n = parseInt(hex.replace('#', ''), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255)
}
type Uniforms = Record<string, number | number[]>
type Options = { speed: number; paused: boolean; mouse: boolean; click: boolean; dpr: number }
// Draws a fragment shader on a canvas inside the returned element. It runs at
// about 60 frames a second, only on screen, and holds one still frame when
// paused or when the visitor prefers reduced motion.
function useShader(fragment: string, uniforms: Uniforms, options: Options) {
  const host = useRef<HTMLDivElement>(null)
  const live = useRef({ uniforms, options })
  const redraw = useRef(() => {})
  // New props are picked up by the next frame, without starting over
  useEffect(() => {
    live.current = { uniforms, options }
    redraw.current()
  })
  useEffect(() => {
    const box = host.current
    if (!box) return
    const canvas = document.createElement('canvas')
    canvas.setAttribute('aria-hidden', 'true')
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' })
    // Without WebGL the plain background colour stays
    if (!gl) return
    const program = gl.createProgram()!
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn(gl.getProgramInfoLog(program))
      return
    }
    box.prepend(canvas)
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    const places = new Map<string, WebGLUniformLocation | null>()
    const set = (name: string, value: number | number[]) => {
      if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name))
      const place = places.get(name)!
      if (typeof value === 'number') gl.uniform1f(place, value)
      else if (value.length === 2) gl.uniform2fv(place, value)
      else gl.uniform3fv(place, value)
    }
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const still = () => media.matches || live.current.options.paused
    // A still picture starts a few seconds in, where the effect has taken shape
    let time = 6, age = 99, frame = 0, last = 0, visible = true
    const mouse = { x: 0.5, y: 0.5, on: 0 }
    const eased = { ...mouse }
    const click = { x: 0.5, y: 0.5 }
    const draw = () => {
      set('uSize', [canvas.width, canvas.height])
      set('uTime', time)
      set('uMouse', [eased.x, eased.y, eased.on])
      set('uClick', [click.x, click.y, age])
      for (const name in live.current.uniforms) set(name, live.current.uniforms[name])
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop)
      if (!visible || still() || now - last < 1000 / 60 - 4) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      time += dt * live.current.options.speed
      age += dt
      for (const key of ['x', 'y', 'on'] as const) eased[key] += (mouse[key] - eased[key]) * Math.min(1, dt * 6)
      draw()
    }
    const resize = () => {
      const ratio = Math.min(devicePixelRatio || 1, live.current.options.dpr)
      canvas.width = Math.max(1, Math.round(box.clientWidth * ratio))
      canvas.height = Math.max(1, Math.round(box.clientHeight * ratio))
      gl.viewport(0, 0, canvas.width, canvas.height)
      draw()
    }
    // Listens on the window, so it also works underneath your content
    const locate = (event: PointerEvent) => {
      const r = box.getBoundingClientRect()
      const x = (event.clientX - r.left) / r.width
      const y = 1 - (event.clientY - r.top) / r.height
      return { x, y, inside: x >= 0 && x <= 1 && y >= 0 && y <= 1 }
    }
    const move = (event: PointerEvent) => {
      const at = locate(event)
      mouse.on = at.inside && live.current.options.mouse ? 1 : 0
      if (mouse.on) Object.assign(mouse, { x: at.x, y: at.y })
    }
    const leave = () => {
      mouse.on = 0
    }
    const down = (event: PointerEvent) => {
      const at = locate(event)
      if (!at.inside || !live.current.options.click) return
      Object.assign(click, { x: at.x, y: at.y })
      age = 0
    }
    redraw.current = draw
    const size = new ResizeObserver(resize)
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
    })
    size.observe(box)
    view.observe(box)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', down, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    resize()
    frame = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(frame)
      size.disconnect()
      view.disconnect()
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', down)
      document.documentElement.removeEventListener('pointerleave', leave)
      redraw.current = () => {}
      gl.getExtension('WEBGL_lose_context')?.loseContext()
      canvas.remove()
    }
  }, [fragment])
  return host
}

interface Props extends HTMLAttributes<HTMLDivElement> {
  /** Each line takes one of these, up to six */
  colors?: string[]
  backgroundColor?: string
  lines?: number
  layers?: number
  twist?: number
  /** Turns of the whole spiral. Negative goes the other way. */
  spin?: number
  /** 0 looks straight down the middle, 1 almost along the edge */
  tilt?: number
  glow?: number
  grain?: number
  speed?: number
  paused?: boolean
  mouseInteraction?: boolean
  clickBurst?: boolean
  /** Highest pixel ratio to draw at. Lower is faster. */
  dpr?: number
}

export default function LineSpiral({
  colors = ['#ff7a2e', '#f4b942', '#ffd9b0', '#d9485f'],
  backgroundColor = '#0f0b0a',
  lines = 6,
  layers = 3,
  twist = 1,
  spin = 0.3,
  tilt = 0.35,
  glow = 1,
  grain = 0.15,
  speed = 1,
  paused = false,
  mouseInteraction = true,
  clickBurst = true,
  dpr = 1.5,
  style,
  ...rest
}: Props) {
  const palette = colors.length ? colors.slice(0, 6) : ['#ff7a2e']
  const host = useShader(
    FRAGMENT,
    {
      uBackground: rgb(backgroundColor),
      uColors: palette.flatMap(rgb),
      uCount: palette.length,
      uLines: Math.max(1, Math.round(lines)),
      uLayers: layers,
      uTwist: twist,
      uSpin: spin,
      uTilt: tilt,
      uGlow: glow,
      uGrain: grain,
    },
    { speed, paused, mouse: mouseInteraction, click: clickBurst, dpr },
  )
  return (
    <div
      ref={host}
      {...rest}
      style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: backgroundColor, ...style }}
    />
  )
}
