import { useEffect, useRef, type ReactNode } from 'react'

// Rain on a steamed-up window. The drops are simulated: they grow, get too heavy,
// slide in fits and starts, swallow what they meet and leave small ones behind.
// Each frame they are drawn into a "water" texture (which way the glass bends)
// and wipe a "clear" texture that slowly steams up again. The last shader puts
// the photo, the steam and the drops together.
type Props = {
  src: string
  children?: ReactNode
  className?: string
  paused?: boolean
  /** How many drops, 0 to 1 */
  density?: number
  dropSize?: number
  fallSpeed?: number
  /** How strongly a drop bends the picture */
  refraction?: number
  /** Blur of the steamed glass in px */
  frostBlur?: number
  /** How milky the steam is, 0 to 1 */
  frostHaze?: number
  /** Fine beads of water on the steam, 0 to 1 */
  beads?: number
  /** Seconds until a wiped spot has steamed up again */
  refog?: number
  /** Wipe the glass with the cursor or a finger */
  wipe?: boolean
}

const QUAD = `#version 300 es
layout(location = 0) in vec4 a;
out vec2 uv;
void main() { uv = a.xy * 0.5 + 0.5; gl_Position = vec4(a.xy, 0.0, 1.0); }`

// Drops and wipes are points: x, y and radius in px, and how stretched they are
const POINTS = `#version 300 es
layout(location = 0) in vec4 a;
uniform vec2 uSize;
uniform float uScale;
out float stretch;
void main() {
  gl_Position = vec4(a.x / uSize.x * 2.0 - 1.0, 1.0 - a.y / uSize.y * 2.0, 0.0, 1.0);
  gl_PointSize = a.z * uScale;
  stretch = a.w;
}`

// Red holds how much water there is, blue and green its direction from the
// middle of the drop. Adding drops together makes neighbours melt into one.
const DROP = `#version 300 es
precision highp float;
in float stretch;
out vec4 result;
void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0;
  // A running drop is round below and drawn out above
  q.y = (q.y - 0.3 * stretch) / (q.y > 0.3 * stretch ? 1.0 - 0.3 * stretch : 1.0 + 0.3 * stretch);
  q.x /= mix(1.0, 0.62 + 0.3 * smoothstep(-1.0, 0.4, q.y), stretch);
  float m = max(0.0, 1.0 - dot(q, q));
  float water = m * m;
  result = vec4(water, water * (q * 0.5 + 0.5), 1.0);
}`

const WIPE = `#version 300 es
precision highp float;
out vec4 result;
void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0;
  result = vec4(vec3(smoothstep(1.0, 0.45, length(q))), 1.0);
}`

const FILL = `#version 300 es
precision highp float;
uniform vec4 uFill;
out vec4 result;
void main() { result = uFill; }`

const BLUR = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D uPhoto;
uniform vec2 uCover, uRadius;
uniform float uLevel;
out vec4 result;
void main() {
  vec2 at = (uv - 0.5) * uCover + 0.5;
  vec3 sum = vec3(0.0);
  float total = 0.0;
  // A sunflower of samples gives lights a round, lens-like glow
  for (int i = 0; i < 72; i++) {
    float r = sqrt((float(i) + 0.5) / 72.0), t = float(i) * 2.399963;
    vec3 c = textureLod(uPhoto, at + vec2(cos(t), sin(t)) * r * uRadius, uLevel).rgb;
    float w = 1.0 + 2.5 * dot(c, c) * 0.33;
    sum += c * w;
    total += w;
  }
  result = vec4(sum / total, 1.0);
}`

const GLASS = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D uPhoto, uFrost, uWater, uClear;
uniform vec2 uCover, uSize;
uniform float uRefraction, uHaze, uBeads, uScale, uBead;
out vec4 result;
vec3 hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yxz + 33.33);
  return fract((q.xxy + q.yzz) * q.zyx);
}
vec3 photo(vec2 at, float level) {
  return textureLod(uPhoto, (clamp(at, 0.002, 0.998) - 0.5) * uCover + 0.5, level).rgb;
}
// One layer of condensation: a bead or nothing in each square of a grid. The
// grid is turned and its rows are shifted, so no lines show.
vec3 bead(vec2 px, float cell, float amount, float turn) {
  mat2 spin = mat2(cos(turn), -sin(turn), sin(turn), cos(turn));
  px = spin * px;
  px.x += hash(vec2(floor(px.y / cell), cell)).x * cell * 7.0;
  vec2 id = floor(px / cell);
  vec3 h = hash(id + cell);
  float r = cell * (0.16 + 0.26 * h.z) * step(1.0 - amount, h.x);
  vec2 q = (fract(px / cell) - 0.5) * cell - (vec2(h.y, h.z) - 0.5) * (cell - 2.0 * r) * 0.9;
  return r < 0.4 ? vec3(0.0) : vec3(q / r * spin, smoothstep(0.6, -0.6, length(q) - r));
}
void main() {
  vec2 px = vec2(uv.x, 1.0 - uv.y) * uSize;
  float steam = 1.0 - smoothstep(0.08, 0.75, texture(uClear, uv).r);
  vec4 water = texture(uWater, uv);
  float cut = smoothstep(0.27, 0.33, water.r);
  vec2 n = water.r > 0.01 ? (water.gb / water.r * 2.0 - 1.0) / 0.68 : vec2(0.0);
  // Steamed glass, and the wet clear glass where a drop has passed
  vec3 frost = texture(uFrost, uv).rgb;
  frost = mix(frost, vec3(0.86, 0.9, 0.92), uHaze);
  vec3 col = mix(photo(uv, 0.6), frost, steam);
  // Beads sit only on the steam, so the drops wipe them away
  float thick = smoothstep(0.55, 1.0, steam) * (1.0 - cut);
  for (int i = 0; i < 2; i++) {
    vec3 b = bead(px + float(i) * 31.0, (i == 0 ? 8.0 : 15.0) * uBead, uBeads * (i == 0 ? 0.75 : 0.4), i == 0 ? 0.6 : 1.9);
    float inside = b.z * thick;
    vec3 seen = photo(uv + vec2(-b.x, b.y) * 0.05 * uRefraction, 2.5);
    seen = mix(frost, seen, 0.7) * (1.06 + 0.3 * b.y - 0.22 * dot(b.xy, b.xy));
    col = mix(col, seen, inside * 0.85);
  }
  // Shade under a drop
  float under = smoothstep(0.1, 0.5, texture(uWater, uv + vec2(0.0, 5.0 / uSize.y)).r);
  col *= 1.0 - 0.32 * under * (1.0 - cut);
  // The drop: a small lens that turns the view behind it upside down
  float rim = clamp(length(n), 0.0, 1.0);
  vec2 bend = vec2(-n.x, n.y) * (0.35 + 0.65 * rim * rim) * 0.17 * uRefraction;
  vec3 lens = photo(uv + bend, 1.0);
  lens *= 1.08 - 0.62 * pow(rim, 5.0);
  lens *= 1.0 + 0.32 * n.y;
  float glint = smoothstep(0.3, 0.08, length(n - vec2(-0.36, -0.5)));
  float bounce = smoothstep(0.62, 0.92, rim) * smoothstep(0.2, 0.95, dot(n, vec2(0.45, 0.89)));
  lens += glint * 0.75 + bounce * 0.28;
  col = mix(col, lens, cut);
  result = vec4(col, 1.0);
}`

type Drop = { x: number; y: number; r: number; speed: number; left: number; hold: number }
const MOST = 700

export function RaindropShader({
  src,
  children,
  className,
  paused = false,
  density = 0.7,
  dropSize = 1,
  fallSpeed = 1,
  refraction = 1,
  frostBlur = 14,
  frostHaze = 0.08,
  beads = 0.6,
  refog = 9,
  wipe = true,
}: Props) {
  const host = useRef<HTMLDivElement>(null)
  const live = useRef({ paused, density, dropSize, fallSpeed, refraction, frostBlur, frostHaze, beads, refog, wipe })
  const redraw = useRef(() => {})
  // New settings are picked up by the next frame, without a fresh start
  useEffect(() => {
    live.current = { paused, density, dropSize, fallSpeed, refraction, frostBlur, frostHaze, beads, refog, wipe }
    redraw.current()
  })
  useEffect(() => {
    const box = host.current
    if (!box) return
    const canvas = document.createElement('canvas')
    canvas.setAttribute('aria-hidden', 'true')
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity .5s'
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' })
    // Without WebGL the plain photo underneath stays
    if (!gl) return
    const smooth = Boolean(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))

    const program = (vertex: string, fragment: string) => {
      const made = gl.createProgram()!
      for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
        const shader = gl.createShader(type)!
        gl.shaderSource(shader, source)
        gl.compileShader(shader)
        gl.attachShader(made, shader)
      }
      gl.linkProgram(made)
      if (!gl.getProgramParameter(made, gl.LINK_STATUS)) console.warn(gl.getProgramInfoLog(made))
      const places = new Map<string, WebGLUniformLocation | null>()
      return {
        use: () => gl.useProgram(made),
        at: (name: string) => {
          if (!places.has(name)) places.set(name, gl.getUniformLocation(made, name))
          return places.get(name)!
        },
      }
    }
    const drop = program(POINTS, DROP)
    const wiper = program(POINTS, WIPE)
    const fill = program(QUAD, FILL)
    const blur = program(QUAD, BLUR)
    const glass = program(QUAD, GLASS)

    const quad = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, quad)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 0, 3, -1, 0, 0, -1, 3, 0, 0]), gl.STATIC_DRAW)
    const points = gl.createBuffer()
    const data = new Float32Array(MOST * 4)
    gl.bindBuffer(gl.ARRAY_BUFFER, points)
    gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW)
    gl.enableVertexAttribArray(0)
    const screen = () => {
      gl.bindBuffer(gl.ARRAY_BUFFER, quad)
      gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    const spots = (count: number) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, points)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, count * 4)
      gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0)
      gl.drawArrays(gl.POINTS, 0, count)
    }

    // Textures to draw into
    const target = () => ({ texture: gl.createTexture(), buffer: gl.createFramebuffer(), w: 1, h: 1 })
    const water = target()
    const clear = target()
    const frost = target()
    const resizeTarget = (t: ReturnType<typeof target>, w: number, h: number, fine = false) => {
      t.w = Math.max(1, Math.round(w))
      t.h = Math.max(1, Math.round(h))
      gl.bindTexture(gl.TEXTURE_2D, t.texture)
      if (fine && smooth) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, t.w, t.h, 0, gl.RGBA, gl.HALF_FLOAT, null)
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, t.w, t.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
      for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE)
      for (const way of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, way, gl.LINEAR)
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.buffer)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.texture, 0)
    }
    const into = (t: ReturnType<typeof target> | null) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.buffer : null)
      gl.viewport(0, 0, t ? t.w : canvas.width, t ? t.h : canvas.height)
    }

    const photo = gl.createTexture()
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const still = () => live.current.paused || media.matches
    let w = 1, h = 1, ratio = 1, ready = false, visible = true
    let frame = 0, last = 0, fade = 0, blurred = -1
    let drops: Drop[] = []
    let wipes: [number, number, number][] = []
    const image = new Image()

    // The part of the photo that fills the box, like object-fit: cover
    const cover = () => {
      const photoShape = image.naturalWidth / image.naturalHeight || 1
      const shape = w / h
      return shape > photoShape ? [1, photoShape / shape] : [shape / photoShape, 1]
    }
    const paintFrost = () => {
      const radius = Math.max(0.5, live.current.frostBlur) * 1.6
      const [cx, cy] = cover()
      into(frost)
      blur.use()
      gl.disable(gl.BLEND)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, photo)
      gl.uniform1i(blur.at('uPhoto'), 0)
      gl.uniform2f(blur.at('uCover'), cx, cy)
      gl.uniform2f(blur.at('uRadius'), (radius / w) * cx, (radius / h) * cy)
      // Read a smaller copy of the photo when the blur is wide
      const texel = (radius / w) * cx * image.naturalWidth
      gl.uniform1f(blur.at('uLevel'), Math.max(0, Math.log2(texel / 5)))
      screen()
      blurred = live.current.frostBlur
    }

    const size = () => live.current.dropSize
    const tooHeavy = () => 8.5 * size()
    const add = (x: number, y: number, r: number, speed = 0) => {
      if (drops.length < MOST) drops.push({ x, y, r, speed, left: 0, hold: Math.random() })
    }
    const step = (dt: number) => {
      const { density: many, fallSpeed: pace } = live.current
      const area = (w * h) / 600000
      // Now and then a fat drop lands, most are small
      const wanted = many * area * 26 * dt
      for (let n = wanted; n > 0; n--)
        if (Math.random() < n) add(Math.random() * w, Math.random() * h, (1.6 + Math.random() ** 5 * 8.5) * size())
      drops.sort((a, b) => b.r - a.r)
      const room = Math.min(MOST - 60, many * area * 330)
      if (drops.length > room) drops.length = Math.floor(room)
      for (const d of drops) {
        if (!d.r) continue
        const over = d.r / tooHeavy()
        d.hold -= dt
        // Sliding water sticks and slips
        if (over > 1 || d.speed > 4) {
          if (d.hold < 0) d.hold = 0.15 + Math.random() * 0.7
          const slip = d.hold < 0.22 ? 0.25 : 1
          const goal = over > 0.62 ? (40 + 190 * (over - 0.6)) * slip * pace : 0
          d.speed += (goal - d.speed) * Math.min(1, dt * 5)
        }
        if (d.speed > 1) {
          const down = d.speed * dt
          d.y += down
          d.x += Math.sin(d.y * 0.035 + d.r * 9) * down * 0.13
          d.left += down
          if (d.left > d.r * (1.1 + Math.random() * 1.6)) {
            const small = d.r * (0.13 + Math.random() * 0.2)
            add(d.x + (Math.random() - 0.5) * d.r * 0.5, d.y - d.r * 1.35, small)
            d.r = Math.cbrt(Math.max(0, d.r ** 3 - small ** 3 * 4))
            d.left = 0
          }
          wipes.push([d.x, d.y, d.r * 1.15])
          // Swallow whatever is in the way
          for (const o of drops) {
            if (o === d || !o.r || o.r > d.r) continue
            const dx = o.x - d.x, dy = o.y - d.y, near = (d.r + o.r) * 0.82
            if (dy > -d.r * 0.6 && dx * dx + dy * dy < near * near) {
              d.r = Math.min(17 * size(), Math.cbrt(d.r ** 3 + o.r ** 3))
              d.x += dx * 0.12
              o.r = 0
            }
          }
        } else if (d.r > 3 * size()) d.r += dt * 0.12 * size()
        if (d.y - d.r * 2 > h) d.r = 0
      }
      drops = drops.filter((d) => d.r > 0.5)
    }
    // Let the glass steam up again, then wipe it where something passed
    const paintClear = (dt: number) => {
      into(clear)
      gl.enable(gl.BLEND)
      fade += dt / Math.max(0.5, live.current.refog)
      const ticks = Math.floor(fade * 255)
      if (ticks) {
        fade -= ticks / 255
        gl.blendEquation(gl.FUNC_REVERSE_SUBTRACT)
        gl.blendFunc(gl.ONE, gl.ONE)
        fill.use()
        const v = ticks / 255
        gl.uniform4f(fill.at('uFill'), v, v, v, 0)
        screen()
      }
      if (wipes.length) {
        gl.blendEquation(gl.MAX)
        wiper.use()
        gl.uniform2f(wiper.at('uSize'), w, h)
        gl.uniform1f(wiper.at('uScale'), (clear.w / w) * 2)
        const count = Math.min(MOST, wipes.length)
        for (let i = 0; i < count; i++) data.set([...wipes[i], 0], i * 4)
        spots(count)
        wipes = []
      }
      gl.blendEquation(gl.FUNC_ADD)
    }
    const paint = () => {
      if (!ready) return
      if (blurred !== live.current.frostBlur) paintFrost()
      into(water)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.enable(gl.BLEND)
      gl.blendEquation(gl.FUNC_ADD)
      gl.blendFunc(gl.ONE, gl.ONE)
      drop.use()
      gl.uniform2f(drop.at('uSize'), w, h)
      gl.uniform1f(drop.at('uScale'), (water.w / w) * 2)
      const count = Math.min(MOST, drops.length)
      for (let i = 0; i < count; i++) {
        const d = drops[i]
        // Water shows down to about two thirds of the radius that is drawn
        data.set([d.x, d.y, d.r * 1.65, Math.min(1, d.speed / 90)], i * 4)
      }
      spots(count)
      gl.disable(gl.BLEND)

      into(null)
      glass.use()
      const textures = { uPhoto: photo, uFrost: frost.texture, uWater: water.texture, uClear: clear.texture }
      Object.entries(textures).forEach(([name, texture], i) => {
        gl.activeTexture(gl.TEXTURE0 + i)
        gl.bindTexture(gl.TEXTURE_2D, texture)
        gl.uniform1i(glass.at(name), i)
      })
      const [cx, cy] = cover()
      gl.uniform2f(glass.at('uCover'), cx, cy)
      gl.uniform2f(glass.at('uSize'), w, h)
      gl.uniform1f(glass.at('uRefraction'), live.current.refraction)
      gl.uniform1f(glass.at('uHaze'), live.current.frostHaze)
      gl.uniform1f(glass.at('uBeads'), live.current.beads)
      gl.uniform1f(glass.at('uBead'), Math.max(0.4, live.current.dropSize))
      screen()
    }
    // Rain for a while before the first picture, so the window already looks lived in
    const warmUp = () => {
      drops = []
      into(clear)
      gl.clearColor(0, 0, 0, 1)
      gl.clear(gl.COLOR_BUFFER_BIT)
      const area = (w * h) / 600000
      for (let i = live.current.density * area * 230; i > 0; i--)
        add(Math.random() * w, Math.random() * h, (1.6 + Math.random() ** 4 * 8) * size())
      for (let i = 0; i < 150; i++) {
        step(1 / 30)
        paintClear(1 / 30)
      }
    }
    const resize = () => {
      w = Math.max(1, box.clientWidth)
      h = Math.max(1, box.clientHeight)
      ratio = Math.min(1.5, devicePixelRatio || 1)
      canvas.width = Math.round(w * ratio)
      canvas.height = Math.round(h * ratio)
      resizeTarget(water, canvas.width, canvas.height, true)
      resizeTarget(clear, w * 0.75, h * 0.75)
      resizeTarget(frost, w / 2, h / 2)
      blurred = -1
      if (!ready) return
      warmUp()
      paint()
    }
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop)
      if (!ready || !visible || still() || now - last < 1000 / 60 - 4) return
      const dt = Math.min(0.04, (now - last) / 1000)
      last = now
      step(dt)
      paintClear(dt)
      paint()
    }

    // The cursor or a finger wipes the steam, and the water it gathers runs down
    let from: { x: number; y: number } | null = null
    let gathered = 0
    const move = (event: PointerEvent) => {
      const r = box.getBoundingClientRect()
      const x = event.clientX - r.left, y = event.clientY - r.top
      if (!live.current.wipe || still() || x < 0 || y < 0 || x > r.width || y > r.height) {
        from = null
        return
      }
      const start = from ?? { x, y }
      const length = Math.hypot(x - start.x, y - start.y)
      const steps = Math.min(60, Math.ceil(length / 6))
      const reach = 24
      for (let i = 1; i <= steps; i++) {
        const px = start.x + ((x - start.x) * i) / steps, py = start.y + ((y - start.y) * i) / steps
        wipes.push([px, py, reach])
        for (const d of drops) if (Math.hypot(d.x - px, d.y - py) < reach * 0.8) d.r = 0
      }
      gathered += length
      if (gathered > 130) {
        gathered = 0
        add(x + (Math.random() - 0.5) * 14, y + reach * 0.75, tooHeavy() * (1.02 + Math.random() * 0.25))
      }
      from = { x, y }
    }

    redraw.current = paint
    const watch = new ResizeObserver(resize)
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
    })
    image.crossOrigin = 'anonymous'
    image.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, photo)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, image)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE)
      ready = true
      resize()
      canvas.style.opacity = '1'
    }
    image.src = src
    box.prepend(canvas)
    watch.observe(box)
    view.observe(box)
    window.addEventListener('pointermove', move, { passive: true })
    frame = requestAnimationFrame(loop)
    return () => {
      image.onload = null
      cancelAnimationFrame(frame)
      watch.disconnect()
      view.disconnect()
      window.removeEventListener('pointermove', move)
      redraw.current = () => {}
      gl.getExtension('WEBGL_lose_context')?.loseContext()
      canvas.remove()
    }
  }, [src])
  return (
    <div
      className={className}
      style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}
    >
      {/* Shown until the glass is ready, and wherever WebGL or the photo's permissions are missing */}
      <img
        src={src}
        alt=""
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
      />
      <div ref={host} className="absolute inset-0" />
      {children && <div className="relative z-10">{children}</div>}
    </div>
  )
}
export default RaindropShader
