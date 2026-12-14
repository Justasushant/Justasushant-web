import { useRef } from "react";
export default function ParticleDisintegration({
  label = "Dissolve",
  color = "#ff5926",
  count = 96,
  onClick = () => {},
}) {
  const face = useRef<HTMLSpanElement>(null);
  function burst() {
    const el = face.current!;
    if (el.getAnimations().length) return;
    onClick();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.animate(
      [
        { clipPath: "inset(0)" },
        { clipPath: "inset(0 0 0 100%)", offset: 0.36 },
        { clipPath: "inset(0 0 0 100%)", offset: 0.65 },
        { clipPath: "inset(0)" },
      ],
      { duration: 1250, easing: "ease-in-out" },
    );
    for (let i = 0; i < count; i++) {
      const dot = document.createElement("i"),
        x = Math.random(),
        size = 2 + Math.random() * 6;
      Object.assign(dot.style, {
        position: "absolute",
        left: x * 100 + "%",
        top: Math.random() * 95 + "%",
        background: color,
        width: size + "px",
        height: size + "px",
        borderRadius: "50%",
        pointerEvents: "none",
      });
      el.parentElement!.append(dot);
      const a = dot.animate(
        [
          { opacity: 1, transform: "translate(0,0)" },
          {
            opacity: 0,
            transform:
              "translate(" +
              (Math.random() * 100 - 50) +
              "px," +
              (-30 - Math.random() * 85) +
              "px) scale(.15)",
          },
        ],
        { delay: x * 440, duration: 400 + Math.random() * 320, fill: "both" },
      );
      a.onfinish = () => dot.remove();
    }
  }
  return (
    <button
      className="relative cursor-pointer rounded-full font-semibold text-white"
      onClick={burst}
      type="button"
    >
      <span
        ref={face}
        className="block rounded-full px-9 py-4"
        style={{ background: color }}
      >
        {label}
      </span>
    </button>
  );
}
