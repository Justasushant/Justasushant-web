// npm install @paper-design/shaders-react
// Powered by Paper Shaders, Copyright 2026 Paper, https://shaders.paper.design
import { LiquidMetal } from "@paper-design/shaders-react";
import { useEffect, useState } from "react";

export default function LiquidText({
  text = "SUSHANT",
  speed = 0.65,
  repetition = 3,
  distortion = 0.12,
  colorTint = "#ffffff",
  colorBack = "#090909",
  className = "size-full",
}) {
  const [image, setImage] = useState("");
  const [still, setStill] = useState(true);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setStill(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    const mask = document.createElement("canvas");
    const ctx = mask.getContext("2d")!;
    const font = "900 240px Arial, sans-serif";
    ctx.font = font;
    mask.width = Math.min(3072, Math.ceil(ctx.measureText(text).width) + 60);
    mask.height = 340;
    ctx.font = font;
    ctx.textAlign = "center";
    ctx.fillText(text, mask.width / 2, 245, mask.width - 60);
    setImage(text.trim() ? mask.toDataURL() : "");
  }, [text]);
  return (
    <div
      role="img"
      aria-label={text}
      className={className}
      style={{ background: colorBack }}
    >
      {image && (
        <LiquidMetal
          image={image}
          fit="contain"
          scale={0.88}
          style={{ width: "100%", height: "100%" }}
          colorTint={colorTint}
          colorBack={colorBack}
          speed={still ? 0 : speed}
          repetition={repetition}
          distortion={distortion}
          shiftRed={0}
          shiftBlue={0}
        />
      )}
    </div>
  );
}
