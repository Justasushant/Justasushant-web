import { useEffect, useRef, type ButtonHTMLAttributes } from 'react'

// A pill of plain paper with silky smoke pouring in from one end. The cursor
// stirs the smoke, and a click sends a puff through it.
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
uniform vec3 uSurface;
uniform vec3 uColors[4];
uniform float uReach, uSwirl;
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
float fbm(vec2 p) {
  float sum = 0.0, size = 0.5;
  for (int i = 0; i < 4; i++) {
    sum += noise(p) * size;
    p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1;
    size *= 0.5;
  }
  // Noise keeps to the middle; spread it out to use the whole range
  return clamp((sum - 0.47) * 2.1 + 0.5, 0.0, 1.0);
}
void main() {
  vec2 uv = gl_FragCoord.xy / uSize;
  float wide = uSize.x / uSize.y;
  vec2 p = vec2(uv.x * wide, uv.y);
  // The cursor turns the smoke around itself
  vec2 away = p - vec2(uMouse.x * wide, uMouse.y);
  float close = exp(-dot(away, away) * 1.6) * uMouse.z;
  float turn = close * 1.7 * uSwirl;
  vec2 s = p - away + mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * away;
  // A click pushes it outwards in a ring
  vec2 out_ = p - vec2(uClick.x * wide, uClick.y);
  float ring = exp(-pow((length(out_) - uClick.z * 3.2) * 2.4, 2.0)) * max(0.0, 1.0 - uClick.z / 1.3);
  s -= normalize(out_ + 0.0001) * ring * 0.45;
  // Smoke: noise bent by noise bent by noise, drawn out along the pill
  s *= vec2(0.62, 0.95);
  vec2 a = vec2(fbm(s + vec2(uTime * 0.16, 1.0)), fbm(s + vec2(5.2, 1.3 - uTime * 0.12)));
  vec2 b = vec2(fbm(s + 1.3 * uSwirl * a + vec2(1.7 + uTime * 0.1, 9.2)), fbm(s + 1.3 * uSwirl * a + vec2(8.3, 2.8 - uTime * 0.14)));
  float body = fbm(s * 1.1 + 1.5 * uSwirl * b);
  vec3 smoke = mix(uColors[0], uColors[1], smoothstep(0.5, 0.95, body));
  smoke = mix(smoke, uColors[2], smoothstep(0.42, 0.72, 0.5 * (a.x + b.y) + 0.45 * (uv.x - 0.72)));
  smoke = mix(smoke, uColors[3], smoothstep(0.5, 0.82, 0.5 * (b.x + 1.0 - body) + 0.5 * (uv.x - 0.78)) * 0.9);
  // Thin bright folds, like light through the smoke
  smoke += smoke * pow(1.0 - abs(2.0 * fract(body * 2.0 + a.y) - 1.0), 5.0) * 0.3;
  smoke += ring * 0.16;
  // Dense at the far end, and only wisps where it meets the paper
  float reach = uReach + 0.07 * uMouse.z + 0.1 * ring;
  float edge = uv.x - (1.0 - reach) + (body - 0.5) * 0.4 + (b.x - 0.5) * 0.18;
  float dense = smoothstep(-0.16, 0.2, edge);
  vec3 haze = mix(uSurface, smoke, 0.75);
  vec3 col = mix(uSurface, mix(haze, smoke, smoothstep(0.2, 0.9, dense)), dense);
  col += (hash(gl_FragCoord.xy) - 0.5) * 0.02;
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
  const host = useRef<HTMLSpanElement>(null)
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
    let time = 8, age = 99, frame = 0, last = 0, visible = true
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

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** A second, quieter line under the label */
  hint?: string
  /** Four smoke colours, from the body of the smoke to its darkest parts */
  colors?: string[]
  /** The paper the smoke drifts over */
  surface?: string
  textColor?: string
  arrowColor?: string
  showArrow?: boolean
  /** How far the smoke comes in, from 0 to 1 */
  reach?: number
  swirl?: number
  speed?: number
  /** Highest pixel ratio to draw at. Lower is faster. */
  dpr?: number
}

export default function SmokyButton({
  children = 'Start a project',
  hint = 'Usually replies in a day',
  colors = ['#e8500e', '#f6a13c', '#7c2438', '#1c1420'],
  surface = '#fffaf2',
  textColor = '#1a0e08',
  arrowColor = '#fffaf2',
  showArrow = true,
  reach = 0.42,
  swirl = 1,
  speed = 1,
  dpr = 2,
  type = 'button',
  className = '',
  style,
  ...rest
}: Props) {
  const palette = [0, 1, 2, 3].map((i) => colors[i % Math.max(1, colors.length)] ?? '#e8500e')
  const host = useShader(
    FRAGMENT,
    {
      uSurface: rgb(surface),
      uColors: palette.flatMap(rgb),
      uReach: reach,
      uSwirl: swirl,
    },
    { speed, paused: false, mouse: true, click: true, dpr },
  )
  return (
    <button
      type={type}
      {...rest}
      className={`group relative isolate inline-flex min-h-16 min-w-72 cursor-pointer items-center justify-between gap-16 overflow-hidden rounded-full py-3 pl-7 pr-6 text-left shadow-[0_1px_2px_rgba(26,14,8,0.18),0_14px_30px_-12px_rgba(26,14,8,0.35)] transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_1px_2px_rgba(26,14,8,0.18),0_20px_36px_-12px_rgba(26,14,8,0.45)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current active:translate-y-0 active:scale-[0.985] disabled:pointer-events-none disabled:opacity-55 motion-reduce:transform-none motion-reduce:transition-none ${className}`}
      style={{
        color: textColor,
        // Shown until the smoke is drawn, and where WebGL is missing
        background: `linear-gradient(90deg, ${surface} ${(1 - reach) * 80}%, ${palette[0]}, ${palette[2]})`,
        ...style,
      }}
    >
      <span ref={host} aria-hidden className="absolute inset-0 -z-10 overflow-hidden rounded-full" />
      <span className="flex flex-col">
        <span className="text-[17px] font-semibold leading-snug tracking-tight">{children}</span>
        {hint && <span className="text-[13px] leading-snug opacity-75">{hint}</span>}
      </span>
      {showArrow && (
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          fill="none"
          stroke={arrowColor}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-6 shrink-0 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transform-none"
        >
          <path d="M4 12h15M13 6l6 6-6 6" />
        </svg>
      )}
    </button>
  )
}
