import { lazy, Suspense } from "react";
import { bool, color, num, text, jsx } from "../controls.js";
import { pascal } from "./shared.jsx";

import { liquidDragItems } from "../../data/liquid-drag-items.js";

const poster = "/images/listen-together-poster.webp";
const photos = [poster, ...liquidDragItems.map(item => item.image)];
const absolute = (src) =>
  src.startsWith("/") ? "https://sushant.coneiz.com" + src : src;

function component(
  slug,
  name,
  category,
  description,
  controls,
  load,
  options = {},
) {
  const Demo = lazy(load);
  const { fill = false, demoProps = {}, ...metadata } = options;
  return {
    slug,
    name,
    category,
    description,
    controls,
    fill,
    ...metadata,
    demo: ({ props }) => (
      <Suspense fallback={null}>
        <Demo {...demoProps} {...props} />
      </Suspense>
    ),
    usage: (props) => {
      const values = { ...demoProps, ...props };
      for (const key of ["src", "coverImage"])
        if (values[key]) values[key] = absolute(values[key]);
      if (values.images) values.images = values.images.map(absolute);
      if (values.items)
        values.items = values.items.map((item) => ({
          ...item,
          image: absolute(item.image),
        }));
      const tag = jsx(pascal(slug), values);
      return fill
        ? '<div className="relative h-96 overflow-hidden">\n  ' +
            tag +
            "\n</div>"
        : tag;
    },
  };
}

export default [
  component(
    "vinyl-album-card",
    "Vinyl Album Card",
    "Cards",
    "Slide a vinyl record out of its illustrated sleeve on hover, focus or tap.",
    {
      title: text("Album", "Listen Together"),
      artist: text("Artist", "Sushant Sharma"),
      releaseType: text("Type", "Single"),
      year: text("Year", "2026"),
      coverImage: text("Cover image", poster),
    },
    () => import("../components/vinyl-album-card.tsx"),
    {
      fill: true,
    },
  ),
  component(
    "raindrop-shader",
    "Raindrop Shader",
    "Backgrounds",
    "Rain runs down a steamed-up window. Drops merge and leave clear trails, and your cursor wipes the glass.",
    {
      src: text("Image URL", "/images/scenes/rainy-street.webp"),
      density: num("Rain", 0.7, 0.05, 1, 0.05),
      dropSize: num("Drop size", 1, 0.5, 2, 0.1),
      fallSpeed: num("Fall speed", 1, 0.1, 3, 0.1),
      refraction: num("Refraction", 1, 0, 2, 0.1),
      frostBlur: num("Steam blur", 14, 0, 40, 1),
      frostHaze: num("Haze", 0.08, 0, 0.6, 0.02),
      beads: num("Fine beads", 0.6, 0, 1, 0.05),
      refog: num("Steams up again after (s)", 9, 1, 30, 1),
      wipe: bool("Wipe with the cursor", true),
      paused: bool("Pause", false),
    },
    () => import("../components/raindrop-shader.tsx"),
    {
      fill: true,
      demoProps: { className: "size-full" },
    },
  ),
  component(
    "burn-carousel",
    "Burn Carousel",
    "Galleries",
    "Click the photograph to light a spreading ember edge and reveal the next slide.",
    {
      duration: num("Duration", 1.4, 0.6, 3, 0.1),
      edgeColor: color("Embers", "#ff6b19"),
    },
    () => import("../components/burn-carousel.tsx"),
    {
      fill: true,
      demoProps: { images: photos.slice(0, 4) },
    },
  ),
  component(
    "paper-plane-send",
    "Paper Plane Send",
    "Buttons",
    "A paper plane accelerates along a curved path and gives way to a checkmark.",
    {
      label: text("Label", "Send"),
      sentLabel: text("Success label", "Sent"),
      iconOnly: bool("Icon only", false),
    },
    () => import("../components/paper-plane-send.tsx"),
    { dependency: "motion", stage: "#dbe7e6" },
  ),
  component(
    "pixel-prompt-button",
    "Pixel Prompt Button",
    "Buttons",
    "A field of responsive pixels ripples when you copy a prompt.",
    {
      label: text("Label", "Copy prompt"),
      prompt: text(
        "Prompt",
        "Build a responsive interface with React and Tailwind CSS.",
      ),
      color: color("Pixels", "#fa7637"),
    },
    () => import("../components/pixel-prompt-button.tsx"),
  ),
  component(
    "infinite-image-field",
    "Infinite Image Field",
    "Galleries",
    "Pan a repeating canvas of classic console photographs in every direction.",
    {
      imageWidth: num("Tile width", 150, 75, 290),
      imageHeight: num("Tile height", 95, 60, 250),
      gap: num("Spacing", 12, 0, 40),
      maxSpeed: num("Maximum speed", 5, 1, 14),
      smoothing: num("Smoothing", 0.07, 0.01, 0.3, 0.01),
      borderRadius: num("Corner radius", 6, 0, 24),
    },
    () => import("../components/infinite-image-field.tsx"),
    { fill: true, demoProps: { images: photos.slice(1) } },
  ),
  component(
    "liquid-drag",
    "Liquid Drag",
    "Galleries",
    "Drag through classic gaming consoles with a refractive, liquid-glass transition.",
    {
      duration: num("Duration", 0.85, 0.25, 2, 0.05),
      distortion: num("Distortion", 1, 0, 2, 0.1),
      dispersion: num("Dispersion", 1, 0, 2, 0.1),
      shine: num("Shine", 1, 0, 2, 0.1),
      showArrows: bool("Arrows", true),
      rotateImages: bool("Rotate images", false),
      loop: bool("Loop", true),
    },
    () => import("../components/liquid-drag.tsx"),
    {
      fill: true,
      sourceUrl: "https://reactbits.dev/components/liquid-drag",
      demoProps: { items: liquidDragItems },
    },
  ),
];
