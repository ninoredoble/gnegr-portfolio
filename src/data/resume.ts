// The one source for the resume: /resume/ renders it, and printing that page gives the PDF.
// Rules (GLOSSARY.md, docs/adr/0001 & 0002): plain English, zero jargon stuffing, no weak
// studies, no raw counts unless they back an outcome. Experience = real organizations;
// Projects = Tao Po (a live demo, not a service with customers) and Brownout.
// Backend work is described by what was built (PostgreSQL, TypeScript functions); the Supabase
// platform is named once, under Skills > Cloud & Tools. The 7,500+ tests are a count of test
// cases across Kivora's four repositories (about 8,000 on 2026-12-23), so that line must not say who wrote them.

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
        'Designed and built Kivora with my co-founder: a Flutter app where restaurant staff run their menu, live on the App Store, and a web menu guests open by tapping an NFC tag on their table.',
        'Built stamp cards for Apple and Google Wallet: staff scan a signed code, the server checks the rules, and the guest’s card updates.',
        'Added multi-branch support: branches share one menu, and each keeps its own prices, opening hours, sold-out items and team.',
        'Made the editor preview and the live menu run on the same code, so owners see exactly what guests get. Brand colours adjust automatically so text stays readable (WCAG AA).',
        'Wrote PostgreSQL migrations with row-level security, so the database itself keeps each restaurant’s data separate, and TypeScript functions for staff invites, account deletion and photo uploads.',
        'Every change must pass its checks before it merges, backed by 7,500+ automated tests across four repositories.',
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
        'Co-built the utility’s production ticketing system with a team: customers report outages online; staff route and track them.',
        'Fixed urgent alert emails that never sent, outage tickets that went to the wrong team, and a login that let in unapproved users.',
        'Wrote ticket-routing rules that handle Cebuano spellings (kuryente/koryente), show the matched words and let staff override them.',
        'Moved ticket filtering from the browser, which loaded 1,000 records each time, to PostgreSQL, with cursor pagination and 8 indexes.',
        'Built FuelTrack, a dashboard that turns Excel fuel records into spend by department and exports the utility’s official monthly report.',
      ],
    },
  ] satisfies Role[],
  projects: [
    {
      title: 'Tao Po, a webhook delivery service',
      period: '2026',
      metaLinks: [
        { label: 'ninoredoble.github.io/tao-po', href: 'https://ninoredoble.github.io/tao-po/' },
        { label: 'github.com/ninoredoble/tao-po', href: 'https://github.com/ninoredoble/tao-po' },
      ],
      stack: 'Go, PostgreSQL, TypeScript, Three.js, Docker',
      link: '/work/tao-po/',
      bullets: [
        'Designed and built a service that passes messages between apps. If the receiving app is down, it holds them and keeps trying, in order. In the live demo you can close a shop, send it orders and watch them arrive when it reopens.',
        'Built its queue in PostgreSQL (SKIP LOCKED, leases). After a crash, a message is resent with the same ID, so repeats can be skipped.',
        'Wrote a crash test, run on every push: it kills the server about 12 times, then checks that every accepted message arrived in order.',
        'Signed every delivery (Standard Webhooks) and blocked private addresses at connect time, so it can’t reach an internal network.',
      ],
    },
    {
      title: 'Brownout, a browser game about power grids',
      period: '2026',
      metaLinks: [
        { label: 'ninoredoble.github.io/brownout', href: 'https://ninoredoble.github.io/brownout/' },
        { label: 'github.com/ninoredoble/brownout', href: 'https://github.com/ninoredoble/brownout' },
      ],
      stack: 'TypeScript, Three.js, Web Audio, Vite',
      link: '/work/brownout/',
      bullets: [
        'Designed and built a 3D game where you keep a city lit: overloaded power lines burn out and push their load onto the next one.',
        'Wrote the power-flow solver behind it, with a test confirming that only one of its 13 lines can be cut to keep every home lit.',
      ],
    },
  ] as Project[],
  skills: [
    { group: 'Languages', items: 'TypeScript, JavaScript, Python, Go, Dart, SQL' },
    { group: 'Frontend & Mobile', items: 'Flutter, React, React Native, Next.js, Astro, Three.js, Tailwind CSS' },
    { group: 'Backend & Data', items: 'PostgreSQL, FastAPI, SQLAlchemy, Deno, REST APIs, webhooks, pandas' },
    { group: 'Cloud & Tools', items: 'Docker, Nginx, Cloudflare, Supabase, GitHub Actions' },
    { group: 'Design', items: 'Figma, design systems, design tokens, accessibility (WCAG AA)' },
    { group: 'Practices', items: 'written specs, automated testing, code review, AI-assisted development' },
  ] satisfies SkillGroup[],
  education: [
    {
      title: 'BS Information Technology, Magna Cum Laude',
      org: 'University of Science and Technology of Southern Philippines',
      period: '2022 – 2026',
      notes: 'Dean’s Lister (2022 – 2026) · Cisco Networking Academy, CCNA: Enterprise Networking, Security, and Automation (2024)',
      capstone: {
        before: 'Capstone: led a team of five and designed ',
        name: 'BuyNaBay',
        after: ', a campus marketplace app. It scored 87.45/100 on the System Usability Scale (60 testers).',
        href: 'https://ninoredoble.is-a.dev/work/buynabay/',
      },
    },
  ] satisfies EducationItem[],
};
