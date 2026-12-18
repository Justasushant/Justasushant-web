import { useId, useRef } from "react";
export default function DistortedButton({
  label = "Distort",
  color = "#caff42",
  strength = 36,
  onClick = () => {},
}) {
  const id = useId().replace(/[^a-z0-9]/gi, ""),
    wave = useRef<SVGAnimateElement>(null);
  function wobble() {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      wave.current?.beginElement();
  }
  return (
    <button
      type="button"
      className="relative cursor-pointer font-bold text-black"
      onPointerEnter={wobble}
      onClick={() => {
        wobble();
        onClick();
      }}
    >
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <filter id={id} x="-50%" y="-100%" width="200%" height="300%">
          <feTurbulence
            baseFrequency=".016 .035"
            numOctaves="2"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="0"
            xChannelSelector="R"
            yChannelSelector="G"
          >
            <animate
              ref={wave}
              attributeName="scale"
              values={[0, strength, -strength * 0.6, strength * 0.3, 0].join(
                ";",
              )}
              dur=".65s"
              begin="indefinite"
            />
          </feDisplacementMap>
        </filter>
      </svg>
      <span
        className="block rounded-xl px-10 py-4"
        style={{ background: color, filter: "url(#" + id + ")" }}
      >
        {label}
      </span>
    </button>
  );
}
