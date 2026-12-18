import { useEffect, useId, useRef } from "react";
export default function MorphingText({
  words = "Imagine,Design,Build",
  seconds = 2,
  color = "#ff7943",
}) {
  const id = useId().replace(/[^a-z0-9]/gi, ""),
    ref = useRef<HTMLDivElement>(null);
  const list = words
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  useEffect(() => {
    const labels = ref.current!.querySelectorAll("span"),
      media = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, start = performance.now();
    function draw(now: number) {
      const t = media.matches ? 0 : (now-start) / (1000 * Math.max(seconds, 0.5)),
        i = Math.floor(t),
        k = Math.max(0, (t - i - 0.6) / 0.4);
      labels.forEach((el, j) => {
        const a = j ? k : 1 - k;
        const word = list[(i+j)%list.length] || "";
        if(el.textContent !== word) el.textContent = word;
        el.style.opacity = String(Math.sqrt(a));
        el.style.filter =
          "blur(" + Math.min(30, (6 * (1 - a)) / Math.max(0.01, a)) + "px)";
      });
      if (!media.matches) frame = requestAnimationFrame(draw);
    }
    function reset() {
      cancelAnimationFrame(frame);
      start=performance.now();
      draw(start);
    }
    reset();
    media.addEventListener("change", reset);
    return () => {
      cancelAnimationFrame(frame);
      media.removeEventListener("change", reset);
    };
  }, [words, seconds]);
  return (
    <div
      role="img"
      aria-label={words}
      ref={ref}
      className="grid text-center text-5xl font-bold tracking-tight"
      style={{ color, filter: "url(#" + id + ")" }}
    >
      <svg className="absolute" width="0" height="0">
        <filter id={id}>
          <feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 20 -8" />
        </filter>
      </svg>
      <span className="col-start-1 row-start-1" />
      <span className="col-start-1 row-start-1" />
    </div>
  );
}
