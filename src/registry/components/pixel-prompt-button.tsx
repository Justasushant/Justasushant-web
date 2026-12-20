import { useEffect, useRef, useState } from "react";

// Original pixel-field interaction for copying text.
export default function PixelPromptButton({
  label = "Copy prompt",
  prompt = "Build a responsive interface with React and Tailwind CSS.",
  color = "#fa7637",
}: {
  label?: string;
  prompt?: string;
  color?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pointer = useRef({ x: -100, y: -100 });
  const pulse = useRef(-10000);
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const reset = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    const el = canvas.current!,
      ctx = el.getContext("2d")!;
    let frame = 0;
    const paint = (now: number) => {
      const w = el.clientWidth,
        h = el.clientHeight;
      if (el.width !== w || el.height !== h) {
        el.width = w;
        el.height = h;
      }
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = color;
      const t = now - pulse.current;
      for (let x = 3; x < w; x += 5)
        for (let y = 3; y < h; y += 5) {
          const d = Math.hypot(x - pointer.current.x, y - pointer.current.y);
          const local = Math.max(0, 1 - d / 60);
          const ring =
            t < 700
              ? Math.max(0, 1 - Math.abs(d - t * 0.28) / 18) * (1 - t / 700)
              : 0;
          ctx.globalAlpha = Math.min(0.95, 0.15 + local * 0.55 + ring * 0.9);
          ctx.fillRect(x, y, 2.5, 2.5);
        }
      frame = requestAnimationFrame(paint);
    };
    frame = requestAnimationFrame(paint);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(reset.current);
    };
  }, [color]);
  async function copy() {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      pulse.current = performance.now();
    try {
      await navigator.clipboard.writeText(prompt);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    clearTimeout(reset.current);
    reset.current = setTimeout(() => setStatus("idle"), 1700);
  }
  return (
    <button
      type="button"
      onClick={copy}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointer.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      }}
      onPointerLeave={() => {
        pointer.current = { x: -100, y: -100 };
      }}
      className="relative isolate overflow-hidden rounded-full border border-white/15 bg-[#151313] px-6 py-4 text-sm font-semibold text-[#fff7ed]"
    >
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 size-full"
      />
      <span
        className="rounded-full bg-[#151313]/90 px-3 py-1"
        aria-live="polite"
      >
        {status === "copied"
          ? "✓ Copied"
          : status === "failed"
            ? "Try again"
            : label}
      </span>
    </button>
  );
}
