// All the text and links on the site live here.
// Edit this file to update your portfolio — no need to touch the components.

export const site = {
  name: 'Sushant Sharma',
  role: 'Frontend Developer & UI Engineer',
  company: 'CONEIZ Enterprises',
  companyRole: 'Co-founder',
  companyLogo: '/coneiz-logo.webp',
  companyUrl: 'https://coneiz.com',
  // One or two lines about the company, shown in the About section
  companyBlurb:
    'The company I co-founded, where I work on frontend development.',
  tagline:
    'I build websites, and I sweat the small parts that make them nice to use. The best UI I come across, I rebuild and put in the Lab for anyone to copy.',

  email: 'sushant@coneiz.com',
  whatsapp: {
    display: '+91 93588 39896',
    // wa.me needs the number with country code and no symbols
    link: 'https://wa.me/919358839896',
  },
  // Add your profile URLs here. Leave a link as '' to hide it.
  socials: [
    { label: 'GitHub', url: '' },
    { label: 'LinkedIn', url: '' },
    { label: 'X / Twitter', url: '' },
  ],
  discord: 'https://discord.com/users/1054399503052050512',
  instagram: [
    { label: 'Personal', handle: 'justasushant', url: 'https://instagram.com/justasushant' },
    { label: 'Secondary', handle: 'sushant.coneiz', url: 'https://instagram.com/sushant.coneiz' },
  ],
  // Current age confirmed on 8 December 2026. The full birth date stays out of the public site.
  age: 18,
  education: { degree: 'Bachelor of Computer Applications (Online)', short: 'BCA', institution: 'Manipal University Jaipur', status: 'Currently pursuing' },

  about: [
    "I’m Sushant Sharma, an 18-year-old frontend developer and co-founder of CONEIZ Enterprises. I’m also pursuing an online BCA at Manipal University Jaipur.",
    "I started learning frontend in class 8. By class 9, I’d made my first anime-watching website. It was basic, and I don’t have it anymore, but it got me interested in making things people could actually use.",
    "In class 10, I built Anime Sensei, a multiplayer Discord game in Python. Anime characters appeared as people chatted, with rarities from common to legendary. Players could collect and train them, complete daily quests, choose roles like ninja or merchant, and fight turn-based battles with an in-game currency system.",
    "I started freelancing in 2025, while I was in class 11. Now I work on frontend projects at CONEIZ alongside my degree. The Lab is where I keep experimenting with interfaces and sharing the results.",
  ],
  // Shown at the top of the Lab, so nobody mistakes curation for invention
  labNote:
    "Not everything here is my original idea. I collect the best components I find across the internet, take inspiration from them, rebuild and fine-tune them, and present them to you here, free to copy. Stay tuned, there's more every week.",
  inspirations: ['Aceternity UI', 'Magic UI', 'React Bits', 'Skiper UI', 'uiverse.io', 'shadcn/ui'],
  stack: ['React', 'JavaScript', 'TypeScript', 'Tailwind CSS', 'HTML & CSS', 'Canvas', 'Vite', 'Git', 'Python', 'Replit', 'ChatGPT', 'Claude', 'Antigravity', 'VS Code', 'GitHub', 'Copilot', 'Firebase', 'MongoDB', 'MySQL', 'PostgreSQL'],
  now: [
    'Adding a few new components to the Lab every week',
    'Building products at CONEIZ Enterprises',
    'Pursuing a BCA at Manipal University Jaipur',
  ],
}

// Components shown on the home page (the rest live in the Lab)
export const featured = ['line-spiral', 'dither-wave', 'heatwave', 'comic-button', 'folder-card', 'flow-field', 'mosaic-switch', 'spider-sense-text']

// status: 'soon' shows the "Updating soon" card.
// When a project ships, set status: 'live' and fill in the links + image.
export const projects = [
  {
    title: 'Project 01',
    hint: 'A tool for designers & developers',
    description: 'Something small, useful and worth bookmarking.',
    tags: ['React', 'Tailwind'],
    status: 'soon',
    live: '',
    code: '',
  },
  {
    title: 'Project 02',
    hint: 'A full web app',
    description: 'Real data, real users, real edge cases.',
    tags: ['React', 'API', 'Charts'],
    status: 'soon',
    live: '',
    code: '',
  },
  {
    title: 'Project 03',
    hint: 'An interface experiment',
    description: 'Where good UI meets a language model.',
    tags: ['React', 'AI'],
    status: 'soon',
    live: '',
    code: '',
  },
]
