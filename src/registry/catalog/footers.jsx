import RevealFooter from '../components/reveal-footer.tsx'
import MarqueeFooter from '../components/marquee-footer.tsx'
import ColumnsFooter from '../components/columns-footer.tsx'
import { color, jsx, num, text } from '../controls.js'
import { site } from '../../data/site.js'

// Footers sit at the bottom of the stage, like they would on a real page
const footer = (slug, name, Component, description, controls, extra = {}) => ({
  slug,
  name,
  category: 'Footers',
  fill: true,
  stage: '#efe6d8',
  description,
  controls,
  // In small cards the footer is shrunk to fit; on its own page it scrolls
  demo: ({ preview, props }) => (
    <div className="scroll-thin flex size-full flex-col overflow-y-auto">
      <div className="mt-auto w-full" style={{ zoom: preview ? 0.5 : 1 }}>
        <Component {...props} {...extra} />
      </div>
    </div>
  ),
  usage: (p) => jsx(name.replace(/ /g, ''), p),
})

export default [
  footer(
    'reveal-footer',
    'Reveal Footer',
    RevealFooter,
    'Your name in giant letters that rise one by one as the footer scrolls in, plus a live local clock.',
    {
      brand: text('Name', 'SUSHANT'),
      location: text('Location', 'India'),
      timeZone: text('Time zone', 'Asia/Kolkata'),
      accent: color('Name colour', '#ff6a2b'),
    },
  ),
  footer(
    'marquee-footer',
    'Marquee Footer',
    MarqueeFooter,
    'A loud contact footer: huge scrolling words, an email that copies on click, and your social links.',
    {
      email: text('Email', site.email),
      speed: num('Seconds per loop', 24, 4, 60),
      prompt: text('Line above the email', 'Write to me. I read everything.'),
      accent: color('Background colour', '#e8500e'),
      ink: color('Text colour', '#1a0e08'),
    },
  ),
  footer(
    'columns-footer',
    'Columns Footer',
    ColumnsFooter,
    'Link columns and a newsletter form. A checked tablecloth shows through the dark wherever the cursor goes.',
    {
      brand: text('Brand', 'Crumb & Kettle'),
      tagline: text('Tagline', 'Sourdough, buns and filter coffee. Baked before you wake up.'),
      note: text('Note at the bottom', 'Open every day, 7 am to 4 pm'),
      background: color('Background colour', '#233b35'),
      accent: color('Accent colour', '#f4b942'),
    },
  ),
]
