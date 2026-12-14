// npm install @paper-design/shaders-react
// Powered by Paper Shaders, Copyright 2026 Paper, https://shaders.paper.design
import { FlutedGlass as Shader } from "@paper-design/shaders-react";

const artwork =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600"><defs><linearGradient id="g" x2="0.7" y2="1"><stop stop-color="#fff2bf"/><stop offset=".5" stop-color="#ff5010"/><stop offset="1" stop-color="#43104a"/></linearGradient></defs><rect width="900" height="600" fill="#1c1135"/><g fill="url(#g)"><circle cx="290" cy="410" r="310"/><circle cx="690" cy="90" r="220"/><circle cx="790" cy="580" r="145"/></g></svg>',
  );
export default function FlutedGlass({
  size = 0.55,
  angle = 0,
  distortion = 0.65,
  image = "",
}) {
  return (
    <Shader
      style={{ width: "100%", height: "100%" }}
      image={image || artwork}
      angle={angle}
      distortion={distortion}
      size={size}
      fit="cover"
    />
  );
}
