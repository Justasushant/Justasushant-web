// Every Lab category has its own page (/lab/<slug>), named after what people
// search for. `noun` is how the category reads in a sentence.
export const labCategories = {
  Backgrounds: { slug: 'animated-backgrounds', noun: 'background', heading: 'Animated React backgrounds', intro: 'Canvas, shader and CSS backgrounds for heroes and landing pages. Give each one a container with a height and it fills the space.' },
  Buttons: { slug: 'animated-buttons', noun: 'button', heading: 'Animated React buttons', intro: 'Buttons with hover, press and click animations, from a simple ripple to confetti and hold-to-confirm.' },
  Cards: { slug: 'cards', noun: 'card', heading: 'React card components', intro: 'Cards with tilt, flip, spotlight and border effects, plus self-playing chat and terminal cards.' },
  Devices: { slug: 'device-mockups', noun: 'device mockup', heading: 'React device mockups', intro: 'iPhone, Android and Safari frames for showing a screenshot of your app or website.' },
  Elements: { slug: 'ui-elements', noun: 'UI element', heading: 'React UI elements', intro: 'Everyday interface parts with careful motion: tabs, an accordion, a dock, a command palette and toasts.' },
  Footers: { slug: 'footers', noun: 'footer', heading: 'React footer components', intro: 'Animated website footers with link columns, scrolling type and a scroll reveal.' },
  Galleries: { slug: 'image-galleries', noun: 'image gallery', heading: 'React image galleries', intro: 'Image carousels and pannable galleries with shader transitions.' },
  Loaders: { slug: 'loaders', noun: 'loader', heading: 'React loaders and spinners', intro: 'Loading animations and spinners with adjustable size and colour.' },
  Scenes: { slug: 'scroll-animations', noun: 'scroll scene', heading: 'React scroll animations', intro: 'Pinned sections that play as you scroll the page.' },
  Text: { slug: 'text-animations', noun: 'text effect', heading: 'React text animations', intro: 'Typewriter, scramble, glitch, marquee and other animated text effects for headlines.' },
  Transitions: { slug: 'page-transitions', noun: 'page transition', heading: 'React page transitions', intro: 'Full-screen transitions between pages or sections, driven by scrolling, swiping or the keyboard.' },
}

export const categoryPath = (category) =>
  labCategories[category] ? `/lab/${labCategories[category].slug}` : `/lab?category=${encodeURIComponent(category)}`

export const categoryFromSlug = (slug) =>
  Object.keys(labCategories).find((category) => labCategories[category].slug === slug)
