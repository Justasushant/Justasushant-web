import { useEffect, useRef, useState } from "react";

// Original canvas interpretation of a heat-driven image transition.
export default function BurnCarousel({
  images = [
    "https://sushant.coneiz.com/images/listen-together-poster.webp",
    "https://sushant.coneiz.com/images/liquid-drag/game-boy-color.webp",
    "https://sushant.coneiz.com/images/liquid-drag/gamecube.webp",
  ],
  duration = 1.4,
  edgeColor = "#ff6b19",
}: {
  images?: string[];
  duration?: number;
  edgeColor?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const frame = useRef(0);
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const loaded = useRef<HTMLImageElement[]>([]);
  useEffect(() => {
    loaded.current = images.map((src) => {
      const img = new Image();
      img.src = src;
      return img;
    });
    return () => cancelAnimationFrame(frame.current);
  }, [images]);

  function change(step: number, x = 0.5, y = 0.5) {
    if (busy || images.length < 2) return;
    const next = (index + step + images.length) % images.length;
    const target = canvas.current!;
    const ctx = target.getContext("2d")!;
    const old = loaded.current[index],
      incoming = loaded.current[next];
    if (
      !old?.naturalWidth ||
      !incoming?.naturalWidth ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setIndex(next);
      return;
    }
    setBusy(true);
    const bounds = target.getBoundingClientRect();
    const w = (target.width = Math.max(
      1,
      Math.min(1040, Math.round(bounds.width)),
    ));
    const h = (target.height = Math.max(
      1,
      Math.round((w * bounds.height) / bounds.width),
    ));
    const layer = document.createElement("canvas");
    layer.width = w;
    layer.height = h;
    const layerCtx = layer.getContext("2d")!;
    const mask = document.createElement("canvas");
    const mw = (mask.width = Math.ceil(w / 3)),
      mh = (mask.height = Math.ceil(h / 3));
    const maskCtx = mask.getContext("2d")!;
    const pixels = maskCtx.createImageData(mw, mh);
    const heat = maskCtx.createImageData(mw, mh);
    const edge = document.createElement("canvas");
    edge.width = mw;
    edge.height = mh;
    const edgeCtx = edge.getContext("2d")!;
    const tint = document.createElement("canvas").getContext("2d")!;
    tint.fillStyle = edgeColor;
    tint.fillRect(0, 0, 1, 1);
    const [red, green, blue] = tint.getImageData(0, 0, 1, 1).data;
    const distances = new Float32Array(mw * mh);
    let farthest = 0;
    for (let i = 0; i < distances.length; i++) {
      const u = (i % mw) / mw,
        v = Math.floor(i / mw) / mh;
      const rough =
        Math.sin(u * 47 + Math.cos(v * 31)) * Math.cos(v * 37) * 0.036 +
        Math.sin(u * 101 + v * 93) * 0.011 +
        Math.random() * 0.012;
      distances[i] = Math.hypot(((u - x) * w) / h, v - y) + rough;
      farthest = Math.max(farthest, distances[i]);
    }
    const cover = (
      context: CanvasRenderingContext2D,
      image: HTMLImageElement,
    ) => {
      const scale = Math.max(w / image.width, h / image.height);
      context.drawImage(
        image,
        (w - image.width * scale) / 2,
        (h - image.height * scale) / 2,
        image.width * scale,
        image.height * scale,
      );
    };
    const start = performance.now();
    const flakes = Array.from({ length: 100 }, () => ({
      index: Math.floor(Math.random() * distances.length),
      drift: Math.random() * 24 - 12,
      rise: 18 + Math.random() * 65,
      size: 1 + Math.random() * 2.5,
    }));
    const render = (now: number) => {
      const t = Math.min(1, (now - start) / (duration * 1000));
      const radius = -0.06 + (farthest + 0.15) * Math.pow(t, 0.8);
      for (let i = 0; i < distances.length; i++) {
        const d = distances[i] - radius,
          p = i * 4;
        pixels.data[p + 3] = d < 0 ? 255 : 0;
        const glowing = d >= 0 && d < 0.066;
        heat.data[p] = d < 0.018 ? red : 25;
        heat.data[p + 1] = d < 0.018 ? green : 12;
        heat.data[p + 2] = d < 0.018 ? blue : 4;
        heat.data[p + 3] = glowing ? Math.round(255 * (1 - d / 0.08)) : 0;
      }
      maskCtx.putImageData(pixels, 0, 0);
      edgeCtx.putImageData(heat, 0, 0);
      layerCtx.globalCompositeOperation = "source-over";
      layerCtx.clearRect(0, 0, w, h);
      cover(layerCtx, old);
      layerCtx.drawImage(edge, 0, 0, w, h);
      layerCtx.globalCompositeOperation = "destination-out";
      layerCtx.drawImage(mask, 0, 0, w, h);
      cover(ctx, incoming);
      ctx.drawImage(layer, 0, 0);
      for (const flake of flakes) {
        const age = (radius - distances[flake.index]) / 0.24;
        if (age <= 0 || age >= 1) continue;
        ctx.globalAlpha = 1 - age;
        ctx.fillStyle = age < 0.3 ? edgeColor : "#251a15";
        ctx.fillRect(
          ((flake.index % mw) / mw) * w + flake.drift * age,
          (Math.floor(flake.index / mw) / mh) * h - flake.rise * age,
          flake.size,
          flake.size,
        );
      }
      ctx.globalAlpha = 1;
      if (t < 1) frame.current = requestAnimationFrame(render);
      else {
        setIndex(next);
        setBusy(false);
        frame.current = 0;
      }
    };
    frame.current = requestAnimationFrame(render);
  }
  return (
    <div
      className="relative size-full overflow-hidden bg-neutral-950"
      aria-label="Burn carousel"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          change(e.key === "ArrowRight" ? 1 : -1);
        }
      }}
    >
      <img
        src={images[index]}
        alt={`Slide ${index + 1}`}
        className="absolute inset-0 size-full object-cover"
      />
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full"
        style={{ opacity: busy ? 1 : 0 }}
      />
      <button
        type="button"
        aria-label="Burn image to next slide"
        className="absolute inset-0 cursor-pointer"
        disabled={busy}
        onClick={(e) => {
          const b = e.currentTarget.getBoundingClientRect();
          change(
            1,
            (e.clientX - b.left) / b.width,
            (e.clientY - b.top) / b.height,
          );
        }}
      />
      <div className="absolute inset-x-0 bottom-3 flex items-center justify-center gap-3">
        <button
          type="button"
          disabled={busy}
          onClick={() => change(-1)}
          aria-label="Previous slide"
          className="rounded-full bg-black/70 px-4 py-2 text-white"
        >
          ←
        </button>
        <span
          className="rounded-full bg-black/70 px-3 py-2 text-xs text-white"
          aria-live="polite"
        >
          {index + 1} / {images.length}
        </span>
        <button
          type="button"
          disabled={busy}
          onClick={() => change(1)}
          aria-label="Next slide"
          className="rounded-full bg-black/70 px-4 py-2 text-white"
        >
          →
        </button>
      </div>
    </div>
  );
}
