import { useEffect, useRef, type HTMLAttributes } from 'react'

// Bands of heat that rise from one side, glowing hotter as they spread out,
// with shimmering air and a few embers on top. A heat value is worked out per
// pixel and then looked up in your colours, coldest first.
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
uniform vec2 uUp; // points away from the source, or 0,0 for a source in the centre
uniform float uSpacing, uSpread, uHeat, uShimmer, uGrain, uEmbers;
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
vec3 ramp(float heat) {
  float at = clamp(heat, 0.0, 1.0) * uCount;
  vec3 c = uBackground;
  for (int i = 0; i < 6; i++) {
    if (float(i) >= uCount) break;
    c = mix(c, uColors[i], smoothstep(float(i), float(i) + 1.0, at));
  }
  return c;
}
void main() {
  vec2 uv = gl_FragCoord.xy / uSize;
  vec2 aspect = uSize / uSize.y;
  vec2 pos = (uv - 0.5) * aspect;
  bool centred = dot(uUp, uUp) < 0.5;
  // y runs from the source (0) to the far side (1), x across it
  float reach = max(0.001, dot(aspect, abs(uUp)));
  vec2 q = centred ? pos : vec2(dot(pos, vec2(uUp.y, -uUp.x)), dot(pos, uUp) + reach * 0.5) / reach;
  // Hot air bends what is behind it, more the higher it gets
  float sway = noise(vec2(q.x * 3.2, q.y * 4.0 - uTime * 0.7)) - 0.5;
  float sway2 = noise(vec2(q.x * 11.0 + 7.0, q.y * 13.0 - uTime * 1.7)) - 0.5;
  q += (vec2(0.09, 0.05) * sway + vec2(0.02, 0.018) * sway2) * uShimmer * (centred ? 1.0 : 0.25 + q.y);
  // A click sends out one ring of heat, which bends the bands as it passes
  vec2 fromClick = (uv - uClick.xy) * aspect;
  float ring = exp(-pow((length(fromClick) - uClick.z * 0.7) / 0.07, 2.0)) * max(0.0, 1.0 - uClick.z / 1.8);
  q += normalize(fromClick + 0.0001) * ring * 0.06;
  float d = centred ? length(q) * 1.7 : length(vec2(q.x * 0.6 / uSpread, q.y + 0.03));
  float wave = d / (0.185 * uSpacing) - uTime * 0.32;
  float f = fract(wave);
  // A long soft tail behind a firmer front edge
  float band = smoothstep(0.02, 0.62, f) * (1.0 - smoothstep(0.7, 0.98, f));
  float side = centred ? 0.85 : exp(-pow(q.x / ((q.y * 0.95 + 0.1) * uSpread), 2.0) * 1.15);
  float heat = band * side * mix(0.3, 1.12, smoothstep(0.02, 0.85, d));
  heat += side * 0.1 * smoothstep(0.15, 1.0, d);
  // The cursor warms the air around it
  vec2 toMouse = (uv - uMouse.xy) * aspect;
  heat += uMouse.z * exp(-dot(toMouse, toMouse) * 14.0) * (0.24 + 0.4 * band);
  heat += ring * 0.6;
  heat *= uHeat;
  heat += (hash(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) * uGrain * (0.25 + heat);
  vec3 col = ramp(heat);
  // Embers: a few sparks drift away from the source
  vec2 cell = vec2(q.x * 13.0 + sin(q.y * 6.0 + uTime) * 0.25, q.y * 9.0 - uTime * 0.55);
  float seed = hash(floor(cell) + 3.7);
  vec2 inCell = fract(cell) - 0.5 - (vec2(hash(floor(cell) + 9.1), hash(floor(cell) + 5.3)) - 0.5) * 0.6;
  float spark = smoothstep(0.075, 0.0, length(inCell)) * step(1.0 - uEmbers * 0.22, seed);
  spark *= 0.5 + 0.5 * sin(uTime * 5.0 + seed * 90.0);
  col += ramp(1.0) * spark * side * smoothstep(0.05, 0.3, d);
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
    let time = 4, age = 99, frame = 0, last = 0, visible = true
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

type Source = 'bottom' | 'top' | 'left' | 'right' | 'center'
interface Props extends HTMLAttributes<HTMLDivElement> {
  /** Coldest to hottest, up to six */
  colors?: string[]
  backgroundColor?: string
  /** The side the heat rises from */
  source?: Source
  spacing?: number
  spread?: number
  heat?: number
  /** How much the hot air wobbles */
  shimmer?: number
  /** Sparks that drift upwards, 0 for none */
  embers?: number
  grain?: number
  speed?: number
  paused?: boolean
  mouseInteraction?: boolean
  clickWave?: boolean
  /** Highest pixel ratio to draw at. Lower is faster. */
  dpr?: number
}
const UP = { bottom: [0, 1], top: [0, -1], left: [1, 0], right: [-1, 0], center: [0, 0] }

export default function Heatwave({
  colors = ['#4b1626', '#b22a18', '#f2701d', '#f7b538', '#fff1d0'],
  backgroundColor = '#120b0a',
  source = 'bottom',
  spacing = 1,
  spread = 1,
  heat = 1,
  shimmer = 0.6,
  embers = 0.4,
  grain = 0.25,
  speed = 1,
  paused = false,
  mouseInteraction = true,
  clickWave = true,
  dpr = 1.5,
  style,
  ...rest
}: Props) {
  const palette = colors.length ? colors.slice(0, 6) : ['#f2701d']
  const host = useShader(
    FRAGMENT,
    {
      uBackground: rgb(backgroundColor),
      uColors: palette.flatMap(rgb),
      uCount: palette.length,
      uUp: UP[source],
      uSpacing: spacing,
      uSpread: spread,
      uHeat: heat,
      uShimmer: shimmer,
      uEmbers: embers,
      uGrain: grain,
    },
    { speed, paused, mouse: mouseInteraction, click: clickWave, dpr },
  )
  return (
    <div
      ref={host}
      {...rest}
      style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: backgroundColor, ...style }}
    />
  )
}
