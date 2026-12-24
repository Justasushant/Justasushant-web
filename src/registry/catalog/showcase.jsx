import { lazy, Suspense } from "react";
import { color, colors, text, num, select, jsx } from "../controls.js";
import { pascal } from "./shared.jsx";
const speed = num("Speed", 0.65, 0, 2, 0.05),
  image = text("Image URL (optional)", ""),
  cat = text("Image URL", "/images/listen-together-poster.webp"),
  unit = (label, n) => num(label, n, 0, 1, 0.01);
function example(slug, name, category, description, controls, load, stage, extra) {
  // `demoClassName` styles the demo only, so it never shows in the copied code
  const { demoClassName, ...given } = extra ?? {};
  const Demo = lazy(load),
    fill = category === "Backgrounds" || slug === "liquid-text";
  return {
    slug,
    name,
    category,
    description,
    controls,
    fill,
    stage,
    dependency: fill
      ? "@paper-design/shaders-react"
      : slug === "highlighter"
        ? "rough-notation"
        : undefined,
    moreButtons: category === "Buttons",
    demo: ({ props }) => (
      <Suspense fallback={null}>
        <Demo {...given} {...(demoClassName && { className: demoClassName })} {...props} />
      </Suspense>
    ),
    usage: (p) => {
      p = { ...p, ...given };
      if (p.image === cat.default)
        p = { ...p, image: "https://sushant.coneiz.com" + p.image };
      if (p.src?.startsWith("/images/"))
        p = { ...p, src: "https://sushant.coneiz.com" + p.src };
      return fill
        ? '<div className="h-96 overflow-hidden rounded-2xl">\n  '+jsx(pascal(slug), p)+'\n</div>'
        : category === "Devices"
          ? '<div className="flex h-96 justify-center">\n  ' +
            jsx(pascal(slug), p) +
            "\n</div>"
          : jsx(pascal(slug), p);
    },
  };
}
export default [
  example(
    "liquid-text",
    "Liquid Text",
    "Text",
    "Type a word to cast it in moving, reflective chrome.",
    {
      text: text("Text", "SUSHANT"),
      speed,
      repetition: num("Bands", 3, 1, 10),
      distortion: unit("Distortion", 0.12),
      colorTint: color("Metal", "#ffffff"),
      colorBack: color("Background", "#090909"),
    },
    () => import("../components/liquid-text.tsx"),
  ),
  example(
    "water",
    "Water",
    "Backgrounds",
    "Ripples and shifting light move across a painted shoreline.",
    {
      speed,
      waves: unit("Waves", 0.1),
      caustic: unit("Caustics", 0.05),
      colorBack: color("Water", "#075779"),
      image: cat,
    },
    () => import("../components/water.tsx"),
  ),
  example(
    "liquid-metal",
    "Liquid Metal",
    "Backgrounds",
    "White chrome in motion. Try a transparent logo to change the silhouette.",
    {
      speed,
      repetition: num("Bands", 3, 1, 10),
      distortion: unit("Distortion", 0.18),
      colorTint: color("Metal", "#ffffff"),
      colorBack: color("Background", "#090909"),
      image,
    },
    () => import("../components/liquid-metal.tsx"),
  ),
  example(
    "fluted-glass",
    "Fluted Glass",
    "Backgrounds",
    "Turn the glass ribs to bend an image into strips of light.",
    {
      size: unit("Rib size", 0.55),
      angle: num("Angle", 0, -180, 180),
      distortion: unit("Distortion", 0.38),
      image: cat,
    },
    () => import("../components/fluted-glass.tsx"),
  ),
  example(
    "smoke-ring",
    "Smoke Ring",
    "Backgrounds",
    "A loop of glowing smoke with a shifting, frayed edge.",
    {
      speed: num("Speed", 0.5, 0, 2, 0.05),
      thickness: unit("Thickness", 0.55),
      radius: num("Radius", 0.35, 0.1, 0.5, 0.01),
      colors: colors("Smoke", ["#ffffff"]),
    },
    () => import("../components/smoke-ring.tsx"),
  ),
  example(
    "particle-disintegration",
    "Particle Disintegration",
    "Buttons",
    "Click to scatter the button into fine particles and watch it reform.",
    {
      label: text("Label", "Dissolve"),
      color: color("Fill", "#ff5926"),
      count: num("Pieces", 600, 100, 1500, 50),
    },
    () => import("../components/particle-disintegration.tsx"),
    "#efe6d8",
  ),
  example(
    "distorted-button",
    "Distorted Button",
    "Buttons",
    "Hover or tap to send a rubbery wave through the button.",
    {
      label: text("Label", "Distort"),
      color: color("Fill", "#f4b942"),
      strength: num("Strength", 36, 5, 90),
    },
    () => import("../components/distorted-button.tsx"),
    "#29233b",
  ),
  example(
    "morphing-text",
    "Morphing Text",
    "Text",
    "Letters blur together and reshape into the next word.",
    {
      words: text("Words, separated by commas", "Rain,River,Ocean"),
      seconds: num("Seconds per word", 2, 0.5, 6, 0.1),
      color: color("Text", "#1f5f8b"),
    },
    () => import("../components/morphing-text.tsx"),
    "#dbe7e6",
  ),
  example(
    "highlighter",
    "Highlighter",
    "Text",
    "Draw a marker stroke, circle, box or underline around a phrase.",
    {
      text: text("Phrase", "Small details"),
      type: select("Mark", "highlight", [
        "highlight",
        "circle",
        "box",
        "underline",
      ]),
      color: color("Ink", "#ff8a4c"),
    },
    () => import("../components/highlighter.tsx"),
    "#f3ece1",
    { className: "text-5xl font-bold", demoClassName: "text-[clamp(1.75rem,11cqw,3rem)] font-bold" },
  ),
  example(
    "safari",
    "Safari",
    "Devices",
    "Frame a screenshot in a Safari window with your own address. It scales to fit its box.",
    {
      src: text("Screenshot URL", "/images/lab-desktop.jpg"),
      frame: color("Toolbar", "#efe9e1"),
      url: text("Address", "sushant.coneiz.com"),
      alt: text("Alt text", "Website preview"),
    },
    () => import("../components/safari.tsx"),
    "#233b35",
  ),
  example(
    "iphone",
    "iPhone",
    "Devices",
    "Frame a screenshot in an iPhone with a Dynamic Island, a status bar and its side buttons.",
    {
      src: text("Screenshot URL", "/images/lab-mobile.jpg"),
      frame: color("Frame", "#c9b8a5"),
      barColor: color("Status bar", "#f8f4ee"),
      alt: text("Alt text", "Website preview"),
    },
    () => import("../components/iphone.tsx"),
    "#f4b942",
  ),
  example(
    "android",
    "Android",
    "Devices",
    "Frame a screenshot in an Android phone with a punch-hole camera and squarer corners.",
    {
      src: text("Screenshot URL", "/images/lab-mobile.jpg"),
      frame: color("Frame", "#3b4a52"),
      barColor: color("Status bar", "#f8f4ee"),
      alt: text("Alt text", "Website preview"),
    },
    () => import("../components/android.tsx"),
    "#9cc3cf",
  ),
];
