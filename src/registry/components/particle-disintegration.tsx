import { useEffect, useRef } from "react";
export default function ParticleDisintegration({
  label = "Dissolve",
  color = "#ff5926",
  count = 600,
  onClick,
  className = "",
}: {
  label?: string;
  color?: string;
  /** Roughly how many pieces the button breaks into */
  count?: number;
  onClick?: () => void;
  className?: string;
}) {
  const face = useRef<HTMLSpanElement>(null);
  const layer = useRef<HTMLCanvasElement>(null);
  const frame = useRef(0);
  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
    },
    [],
  );
  function burst() {
    onClick?.();
    if (frame.current) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = face.current!,
      canvas = layer.current!,
      ctx = canvas.getContext("2d");
    const stamp = document.createElement("canvas"),
      ink = stamp.getContext("2d");
    if (!ctx || !ink) return;
    const w = el.offsetWidth,
      h = el.offsetHeight,
      pad = 100,
      dpr = Math.min(devicePixelRatio, 2);
    stamp.width = Math.ceil(w * dpr);
    stamp.height = Math.ceil(h * dpr);
    ink.scale(dpr, dpr);
    ink.fillStyle = color;
    ink.beginPath();
    ink.roundRect(0, 0, w, h, h / 2);
    ink.fill();
    const style = getComputedStyle(el);
    ink.font = [style.fontWeight, style.fontSize, style.fontFamily].join(" ");
    ink.textAlign = "center";
    ink.textBaseline = "middle";
    ink.fillStyle = style.color;
    ink.fillText(label, w / 2, h / 2, w - 4);
    canvas.width = Math.ceil((w + 2 * pad) * dpr);
    canvas.height = Math.ceil((h + 2 * pad) * dpr);
    ctx.scale(dpr, dpr);
    const step = Math.max(2, Math.round(Math.sqrt((w * h) / count)));
    const pieces: { x: number; y: number; delay: number; dx: number; dy: number }[] = [];
    for (let y = 0; y < h; y += step)
      for (let x = 0; x < w; x += step)
        pieces.push({
          x,
          y,
          delay: (x / w) * 0.42 + Math.random() * 0.2,
          dx: Math.random() * 90 - 20,
          dy: 10 + Math.random() * 86,
        });
    el.style.opacity = "0";
    const start = performance.now();
    function draw(now: number) {
      const t = (now - start) / 1900;
      ctx!.clearRect(0, 0, w + 2 * pad, h + 2 * pad);
      if (t >= 1) {
        el.style.opacity = "";
        frame.current = 0;
        return;
      }
      const progress = Math.min(1, Math.min(t, 1 - t) * 2.25);
      for (const { x, y, delay, dx, dy } of pieces) {
        const k = Math.min(1, Math.max(0, (progress - delay) / 0.38));
        if (k === 1) continue;
        ctx!.globalAlpha = 1 - k * k;
        const size = step * (1 - k * 0.72);
        ctx!.drawImage(
          stamp,
          x * dpr,
          y * dpr,
          step * dpr,
          step * dpr,
          pad + x + dx * k,
          pad + y - dy * k * k,
          size,
          size,
        );
      }
      frame.current = requestAnimationFrame(draw);
    }
    draw(start);
  }
  return (
    <button
      type="button"
      className={`relative cursor-pointer rounded-full font-semibold text-[#1a0e08] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current ${className}`}
      onClick={burst}
    >
      <span
        ref={face}
        className="block whitespace-nowrap rounded-full px-9 py-4"
        style={{ background: color }}
      >
        {label}
      </span>
      <canvas
        ref={layer}
        aria-hidden="true"
        style={{
          pointerEvents: "none",
          position: "absolute",
          top: -100,
          left: -100,
          width: "calc(100% + 200px)",
          height: "calc(100% + 200px)",
          maxWidth: "none",
        }}
      />
    </button>
  );
}
