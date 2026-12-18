// npm install @paper-design/shaders-react
// Powered by Paper Shaders, Copyright 2026 Paper, https://shaders.paper.design
import { LiquidMetal as Shader } from "@paper-design/shaders-react";
import { useState, useEffect } from "react";

export default function LiquidMetal({
  speed = 0.65,
  repetition = 3,
  distortion = 0.18,
  colorBack = "#090909",
  colorTint = "#ffffff",
  image = "",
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
      colorTint={colorTint}
      shiftRed={0}
      shiftBlue={0}
      repetition={repetition}
      distortion={distortion}
      colorBack={colorBack}
      image={image || undefined}
      scale={0.78}
      speed={still ? 0 : speed}
    />
  );
}
