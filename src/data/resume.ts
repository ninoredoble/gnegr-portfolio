// The one source for the resume: /resume/ renders it, and printing that page gives the PDF.
// Rules (GLOSSARY.md, docs/adr/0001 & 0002): plain English, zero jargon stuffing, no weak
// studies, no raw commit counts. Experience = real organizations; Projects = Brownout (the one flagship study, ADR 0003) and this site.
// Backend work is described by what was built (PostgreSQL, TypeScript functions); the Supabase
// platform is named once, under Skills > Cloud & Tools. Kivora counts are Niño's own migrations and
// functions (first commit), not the repo totals.

export interface ContactLink {
  label: string;
  href: string;
}

export interface Role {
  title: string;
  org: string;
  location: string;
  period: string;
  metaLinks?: ContactLink[];
  stack?: string;
  bullets: string[];
  link?: string;
}

export interface Project {
  title: string;
  metaLinks: ContactLink[];
  stack: string;
  period?: string;
  bullets: string[];
  link?: string;
}

export interface SkillGroup {
  group: string;
  items: string;
}

export interface EducationItem {
  title: string;
  org: string;
  period: string;
  notes?: string;
  capstone?: { before: string; name: string; after: string; href: string };
}

export const RESUME = {
  name: 'Niño Redoble',
  headline: 'Product Designer & Full-Stack Developer',
  location: 'Cagayan de Oro, Philippines',
  links: [
    { label: 'redoble.gninoemmanuel@gmail.com', href: 'mailto:redoble.gninoemmanuel@gmail.com' },
    { label: 'ninoredoble.is-a.dev', href: 'https://ninoredoble.is-a.dev/' },
    { label: 'github.com/ninoredoble', href: 'https://github.com/ninoredoble' },
    { label: 'linkedin.com/in/g-redoble', href: 'https://linkedin.com/in/g-redoble' },
  ] satisfies ContactLink[],
  summary:
    'I design and build web and mobile apps, from first sketch to release. I co-founded MixCortex and build Kivora, a restaurant menu app live on the App Store. Before that, I helped build the ticketing system for the city’s electric utility. BS Information Technology, Magna Cum Laude.',
  experience: [
    {
      title: 'Co-founder · Product Designer, Developer & QA',
      org: 'MixCortex IT Solutions (Kivora)',
      location: 'Cagayan de Oro',
      period: 'Jul 2026 – Present',
      metaLinks: [
        { label: 'App Store (iOS)', href: 'https://apps.apple.com/ph/app/kivora-digital-touchpoint/id6831002615' },
        { label: 'menu.mixcortex.com/kivora-demo-cafe', href: 'https://menu.mixcortex.com/kivora-demo-cafe' },
      ],
      stack: 'Flutter, PostgreSQL, TypeScript, Deno, Cloudflare',
      link: '/work/kivora/',
      bullets: [
        'Built Kivora with my co-founder: a Flutter app for restaurant staff, live on the App Store, and a web menu guests open from an NFC table tag.',
        'Wrote 40+ SQL migrations for its multi-tenant PostgreSQL database, using row-level security so each restaurant only sees its own data.',
        'Wrote 35+ serverless TypeScript functions, including staff invites, account deletion and direct photo uploads to Cloudflare R2.',
        'Built Apple and Google Wallet stamp cards: staff scan a signed code, the server checks the rules, and the guest’s card updates.',
        'Added multi-branch support: each branch has its own prices, opening hours, sold-out items and team, all under one shared menu.',
        'Made the editor preview and the live page share one renderer, with brand colours adjusted automatically to stay readable (WCAG AA).',
        'Backed by 9,000+ automated tests across 4 repositories; every change must pass its checks before it merges.',
      ],
    },
    {
      title: 'UI/UX & System Development Intern',
      org: 'CEPALCO, electric utility',
      location: 'Cagayan de Oro',
      period: 'Feb – May 2026',
      stack: 'Python, FastAPI, SQLAlchemy, PostgreSQL, React, pandas, Docker, Nginx',
      link: '/work/cepalco/',
      bullets: [
        'Co-built the utility’s production ticketing system (team project): customers report outages online; staff route and track them.',
        'Wrote the rule-based ticket router: it handles Cebuano spellings (kuryente/koryente), shows the matched words, and lets staff override it.',
        'Moved ticket filtering from the browser (1,000 records per load) to PostgreSQL, with cursor pagination and 8 new indexes.',
        'Fixed urgent alert emails that never sent, outage tickets going to the wrong team, and a login that let in unapproved users.',
        'Built FuelTrack, a dashboard that turns Excel fuel records into spend by department and exports the utility’s official monthly report.',
      ],
    },
  ] satisfies Role[],
  projects: [
    {
      title: 'Brownout, a browser game about power grids',
      metaLinks: [
        { label: 'ninoredoble.github.io/brownout', href: 'https://ninoredoble.github.io/brownout/' },
        { label: 'github.com/ninoredoble/brownout', href: 'https://github.com/ninoredoble/brownout' },
      ],
      stack: 'TypeScript, Three.js, Web Audio, Vite',
      link: '/work/brownout/',
      bullets: [
        'Designed and built a 3D game where you keep a city lit: overloaded lines burn out and push their load onto the next one.',
        'Wrote the power-flow solver behind it, with tests proving the evening has exactly one perfect move.',
        'Made it work by touch, mouse and keyboard on ten screen sizes, in about 175 KB of compressed JavaScript.',
      ],
    },
    {
      title: 'Personal Portfolio & Resume Platform',
      metaLinks: [
        { label: 'ninoredoble.is-a.dev', href: 'https://ninoredoble.is-a.dev/' },
        { label: 'github.com/ninoredoble/gnegr-portfolio', href: 'https://github.com/ninoredoble/gnegr-portfolio' },
      ],
      stack: 'Astro, React, TypeScript, GitHub Actions',
      link: '/work/portfolio/',
      bullets: [
        'Designed and built this site. One TypeScript file generates the resume page, the PDF and the preview image, so they always match.',
        'Added a CI check that blocks deploys while any claim is marked unverified, and cut image weight by 66% by serving AVIF instead of JPG.',
      ],
    },
  ] as Project[],
  skills: [
    { group: 'Languages', items: 'TypeScript, JavaScript, Dart, Python, SQL' },
    { group: 'Frontend & Mobile', items: 'Flutter, React, React Native (Expo), Next.js, Astro, Three.js, Tailwind CSS' },
    { group: 'Backend & Data', items: 'PostgreSQL (schema design, row-level security, indexing, migrations), REST APIs, FastAPI, SQLAlchemy, Deno, pandas' },
    { group: 'Cloud & Tools', items: 'Docker, Nginx, Cloudflare (Pages, R2), Supabase, GitHub Actions' },
    { group: 'Design', items: 'Figma, design systems, design tokens, accessibility (WCAG AA)' },
    { group: 'Practices', items: 'written specs, automated testing, code review, AI-assisted development' },
  ] satisfies SkillGroup[],
  education: [
    {
      title: 'BS Information Technology, Magna Cum Laude',
      org: 'University of Science and Technology of Southern Philippines',
      period: '2022 – 2026',
      notes: 'Dean’s Lister (2022 – 2026) · CCNA: Enterprise Networking, Security, and Automation (2024)',
      capstone: {
        before: 'Capstone: led a five-person team building ',
        name: 'BuyNaBay',
        after: ', a campus marketplace app. It scored 87.45 on the System Usability Scale with 60 testers.',
        href: 'https://ninoredoble.is-a.dev/work/buynabay/',
      },
    },
  ] satisfies EducationItem[],
};
