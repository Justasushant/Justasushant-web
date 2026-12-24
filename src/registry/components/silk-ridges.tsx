import { useEffect, useRef, type HTMLAttributes } from 'react'

// Sheets of silk laid over each other. Every sheet has one bright edge, a satin
// sheen that dies away behind it, and a soft shadow on the sheet below. The
// sheets are drawn back to front, so folds pinch, part and overlap like cloth.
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
uniform vec3 uBackground, uCloth;
uniform vec3 uColors[6];
uniform float uCount;
uniform float uFolds, uAngle, uCurl, uCrowd, uGlow, uSheen, uSoftness, uGrain;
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
vec3 pearl(float n) {
  float at = fract(n) * uCount;
  vec3 a = uColors[0], b = uColors[0];
  for (int i = 0; i < 6; i++) {
    if (i == int(floor(at))) a = uColors[i];
    if (i == int(mod(floor(at) + 1.0, uCount))) b = uColors[i];
  }
  return mix(a, b, smoothstep(0.0, 1.0, fract(at)));
}
void main() {
  float unit = max(uSize.y, uSize.x * 0.56);
  vec2 pos = (gl_FragCoord.xy - 0.5 * uSize) / unit;
  vec2 lamp = (uMouse.xy - 0.5) * uSize / unit;
  float turn = radians(uAngle);
  mat2 spin = mat2(cos(turn), -sin(turn), sin(turn), cos(turn));
  // x runs along the folds, y across them
  vec2 q = spin * pos;
  vec2 hand = spin * lamp;
  q.y += (noise(q * 1.3 + uTime * 0.05) - 0.5) * 0.16 * uCurl;
  float near = uMouse.z * exp(-dot(q - hand, q - hand) * 7.0);
  float px = 1.5 / unit;
  float gap = 2.1 / uFolds;
  vec3 col = uBackground;
  for (int i = 0; i < 16; i++) {
    if (float(i) >= uFolds) break;
    float k = (float(i) + 0.5) / uFolds;
    // Neighbours share a wave but run a little ahead of each other
    float a = q.x * 1.6 + k * 4.4 + uTime * 0.16;
    float b = q.x * 2.9 - k * 7.5 - uTime * 0.13;
    float c = q.x * 5.3 + k * 15.0 + uTime * 0.21;
    float wave = (0.2 * sin(a) + 0.085 * sin(b) + 0.022 * sin(c)) * uCurl;
    float slope = (0.32 * cos(a) + 0.2465 * cos(b) + 0.1166 * cos(c)) * uCurl;
    float place = mix(-1.05, 1.05, pow(k, exp2(uCrowd)));
    float d = (q.y - place - wave) / sqrt(1.0 + slope * slope);
    // The light slides along the edges, a bit later on each one
    float lit = pow(0.5 + 0.5 * sin(q.x * 1.9 + k * 8.0 - uTime * 0.22), 2.0);
    lit = 0.34 + 0.9 * lit + near * 0.8;
    vec3 tint = pearl(k * 1.15 + q.x * 0.2 + d * 1.1 / (0.4 + uSoftness) + uTime * 0.012);
    vec3 other = pearl(k * 1.15 + q.x * 0.2 + 0.38 + uTime * 0.012);
    // Shadow and a faint halo on whatever lies behind this sheet
    float behind = smoothstep(-0.16 * uSoftness - 0.02, 0.0, d);
    col *= 1.0 - 0.8 * behind * behind;
    col += tint * exp(min(d, 0.0) * 42.0) * lit * 0.2 * uGlow * step(d, 0.0);
    // The sheet
    float inside = max(d, 0.0);
    float width = (0.05 + 0.12 * uSoftness) * (0.6 + 0.7 * lit);
    float fall = exp(-inside / width);
    float satin = pow(0.5 + 0.5 * cos(inside * 15.0 / (0.35 + uSoftness) - 2.4 - 0.9 * sin(q.x * 2.3 + k * 9.0)), 5.0);
    vec3 cloth = uCloth * (0.25 + 0.75 * exp(-inside * 3.0));
    cloth += tint * fall * lit * 1.05 * uSheen;
    cloth += other * satin * exp(-inside * 3.2) * (0.08 + 0.62 * lit) * uSheen;
    // Weave: threads run along the fold
    cloth *= 0.93 + 0.14 * noise(vec2(q.x * 5.0 + k * 40.0, inside * 260.0));
    col = mix(col, cloth, smoothstep(-px, px, d));
    // The edge itself
    float line = abs(d);
    float rim = 0.0012 + 0.0022 * lit;
    col += mix(tint, vec3(1.0, 0.97, 0.92), 0.45 * lit) * pow(rim / (line + rim), 1.6) * lit * 1.15 * uGlow;
  }
  col = col / (1.0 + 0.28 * max(col.r, max(col.g, col.b)));
  col *= 1.0 - 0.35 * smoothstep(0.35, 1.05, length(pos));
  col += (hash(gl_FragCoord.xy + fract(uTime) * 47.0) - 0.5) * uGrain * 0.14;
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
  /** The colours that play over the cloth, up to six */
  colors?: string[]
  /** The cloth where no light falls */
  clothColor?: string
  backgroundColor?: string
  /** How many sheets lie over each other, 2 to 16 */
  folds?: number
  /** Direction of the folds in degrees */
  angle?: number
  /** 0 is a pressed sheet, 2 is crumpled */
  curl?: number
  /** Gathers the folds on one side (positive) or the other (negative) */
  crowd?: number
  /** Width of the sheen and the shadows */
  softness?: number
  /** Brightness of the cloth */
  sheen?: number
  /** Brightness of the edges */
  glow?: number
  grain?: number
  speed?: number
  paused?: boolean
  mouseInteraction?: boolean
  /** Highest pixel ratio to draw at. Lower is faster. */
  dpr?: number
}

export default function SilkRidges({
  colors = ['#ff7a3c', '#f7b766', '#f28b82', '#e2506a', '#5fa9b8'],
  clothColor = '#4a1b22',
  backgroundColor = '#1a0c10',
  folds = 7,
  angle = 38,
  curl = 1,
  crowd = 0.5,
  softness = 1,
  sheen = 1,
  glow = 1,
  grain = 0.25,
  speed = 1,
  paused = false,
  mouseInteraction = true,
  dpr = 1.5,
  style,
  ...rest
}: Props) {
  const palette = colors.length ? colors.slice(0, 6) : ['#ff7a3c']
  const host = useShader(
    FRAGMENT,
    {
      uBackground: rgb(backgroundColor),
      uCloth: rgb(clothColor),
      uColors: palette.flatMap(rgb),
      uCount: palette.length,
      uFolds: Math.max(2, Math.min(16, Math.round(folds))),
      uAngle: angle,
      uCurl: curl,
      uCrowd: crowd,
      uSoftness: softness,
      uSheen: sheen,
      uGlow: glow,
      uGrain: grain,
    },
    { speed, paused, mouse: mouseInteraction, click: false, dpr },
  )
  return (
    <div
      ref={host}
      {...rest}
      style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: backgroundColor, ...style }}
    />
  )
}
