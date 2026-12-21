import { lazy, Suspense } from "react";
import { color, colors, text, num, select, jsx } from "../controls.js";
import { pascal } from "./shared.jsx";
const speed = num("Speed", 0.65, 0, 2, 0.05),
  image = text("Image URL (optional)", ""),
  cat = text("Image URL", "/images/listen-together-poster.webp"),
  unit = (label, n) => num(label, n, 0, 1, 0.01);
function example(slug, name, category, description, controls, load) {
  const Demo = lazy(load),
    fill = category === "Backgrounds" || slug === "liquid-text";
  return {
    slug,
    name,
    category,
    description,
    controls,
    fill,
    dependency: fill
      ? "@paper-design/shaders-react"
      : slug === "highlighter"
        ? "rough-notation"
        : undefined,
    moreButtons: category === "Buttons",
    demo: ({ props }) => (
      <Suspense fallback={null}>
        <Demo {...props} />
      </Suspense>
    ),
    usage: (p) => {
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
      count: num("Particles", 96, 20, 180),
    },
    () => import("../components/particle-disintegration.tsx"),
  ),
  example(
    "distorted-button",
    "Distorted Button",
    "Buttons",
    "Hover or tap to send a rubbery wave through the button.",
    {
      label: text("Label", "Distort"),
      color: color("Fill", "#caff42"),
      strength: num("Strength", 36, 5, 90),
    },
    () => import("../components/distorted-button.tsx"),
  ),
  example(
    "morphing-text",
    "Morphing Text",
    "Text",
    "Letters blur together and reshape into the next word.",
    {
      words: text("Words, separated by commas", "Imagine,Design,Build"),
      seconds: num("Seconds per word", 2, 0.5, 6, 0.1),
      color: color("Text", "#ff7943"),
    },
    () => import("../components/morphing-text.tsx"),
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
      color: color("Ink", "#ff6622"),
    },
    () => import("../components/highlighter.tsx"),
  ),
  example(
    "safari",
    "Safari",
    "Devices",
    "Frame a screenshot in a Safari window with a custom address.",
    {
      src: text("Screenshot URL", "/images/lab-desktop.jpg"),
      frame: color("Frame", "#343333"),
      url: text("Address", "sushant.coneiz.com"),
      alt: text("Alt text", "Website preview"),
    },
    () => import("../components/safari.tsx"),
  ),
  example(
    "iphone",
    "iPhone",
    "Devices",
    "Frame a screenshot in an iPhone with a pill-shaped camera cutout.",
    {
      src: text("Screenshot URL", "/images/lab-mobile.jpg"),
      frame: color("Frame", "#343333"),
      alt: text("Alt text", "Website preview"),
    },
    () => import("../components/iphone.tsx"),
  ),
  example(
    "android",
    "Android",
    "Devices",
    "Frame a screenshot in an Android phone with a punch-hole camera.",
    {
      src: text("Screenshot URL", "/images/lab-mobile.jpg"),
      frame: color("Frame", "#343333"),
      alt: text("Alt text", "Website preview"),
    },
    () => import("../components/android.tsx"),
  ),
];
