// npm install @paper-design/shaders-react
// Powered by Paper Shaders, Copyright 2026 Paper, https://shaders.paper.design
import { SmokeRing as Shader } from "@paper-design/shaders-react";
import { useState, useEffect } from "react";

export default function SmokeRing({
  speed = 0.5,
  thickness = 0.55,
  radius = 0.35,
  colors = ["#ff5311", "#ffbd75", "#fff1db"],
}) {
  const [still, setStill] = useState(true);
  useEffect(() => {
    const m = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setStill(m.matches);
    sync();
    m.addEventListener("change", sync);
    return () => m.removeEventListener("change", sync);
  }, []);
  return (
    <Shader
      style={{ width: "100%", height: "100%" }}
      colors={colors}
      radius={radius}
      thickness={thickness}
      speed={still ? 0 : speed}
    />
  );
}
