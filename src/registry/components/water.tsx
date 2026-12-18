// npm install @paper-design/shaders-react
// Powered by Paper Shaders, Copyright 2026 Paper, https://shaders.paper.design
import { Water as Shader } from "@paper-design/shaders-react";
import { useState, useEffect } from "react";

export default function Water({
  speed = 0.65,
  waves = 0.65,
  caustic = 0.6,
  colorBack = "#075779",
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
      waves={waves}
      caustic={caustic}
      colorBack={colorBack}
      image={image || undefined}
      fit="cover"
      scale={1.05}
      edges={0}
      layering={0.2}
      speed={still ? 0 : speed}
    />
  );
}
