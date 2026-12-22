import type { Profile, Site } from './types'

// Site content: profile, projects and voluntary work (crew).
// Anything still PENDING blocks launch (see launch.ts).
// On its own so the ticker's script can use it without shipping all the project text too.
export const profile: Profile = {
  handle: 'Shoxza',
  name: 'Ben Hughes-Tretnes',
  number: 26,
  tagline: 'Web development student at NTNU Gjøvik',
  pitch: 'I build websites and web apps from the first plan to launch, mostly with React, Node and TypeScript.',
  location: 'Gjøvik, Norway',
  contactNote: 'Get in touch about work, a project, or just to talk F1.',
  email: 'benjaminhughes19@hotmail.com',
  cv: '/Ben-Hughes-Tretnes-CV.pdf',
  linkedin: 'https://www.linkedin.com/in/ben-hughes-tretnes-163a77387/',
  github: 'https://github.com/Shoxza',
  discordId: '250990757962448897',
}

export const site: Site = {
  profile,
  projects: [
    {
      slug: 'raceassistant',
      name: 'RaceAssistant',
      kind: 'personal',
      year: 2026,
      stack: ['TypeScript', 'Node', 'Svelte'],
      description:
        'A personal race engineer for F1 26, Assetto Corsa Competizione and Le Mans Ultimate. It reads live telemetry, makes radio calls and coaches you between runs.',
      features: [
        'Radio calls for fuel, gaps, tyres and pit window',
        'Lap recording with trace comparison',
        'Stream Deck hotkeys for quick access',
        'Live timing dashboard for a second screen',
      ],
      links: [{ label: 'Live demo', href: 'https://race-assistant-eta.vercel.app/' }],
      // The hosted demo: a made-up race that plays out, no game needed. Poster taken 2026-12-18.
      visual: {
        kind: 'demo',
        src: 'https://race-assistant-eta.vercel.app/',
        label: 'RaceAssistant live demo',
        size: [1600, 900],
        poster: {
          src: '/projects/raceassistant-demo.webp',
          alt: 'The Live screen in the middle of a race: P7 with 42 minutes left, last lap 1:30.812, stint pace bars, tyre pressures, fuel for 9 laps, the running order and the radio log',
          width: 1200,
          height: 675,
        },
        note: 'A made-up race, no game connected. Press 16× to watch the pit stop play out.',
      },
    },
    {
      slug: 'anti-f1-spoiler',
      name: 'Anti F1 Spoiler',
      kind: 'personal',
      year: 2026,
      stack: ['TypeScript', 'WebExtensions'],
      description:
        "A browser extension that hides F1 content on YouTube and Instagram until you've watched the race.",
      features: [
        'Auto mode that only blocks on race weekends',
        'Hide all F1 content or only the results',
        'Works in Firefox and Chrome/Edge from one TypeScript codebase',
      ],
      links: [],
      // Screenshots taken 2026-11-18.
      visual: {
        kind: 'images',
        images: [
          {
            src: '/projects/anti-f1-spoiler-modal.webp',
            alt: "The extension's popup in Auto mode: not blocking right now, the next race weekend, and a choice between hiding all F1 content or only results",
            width: 313,
            height: 341,
            caption: 'Auto mode blocks on race weekends only and you choose when to block and how long',
          },
          {
            src: '/projects/anti-f1-spoiler-pre.webp',
            alt: "YouTube's front page without the extension, with F1 qualifying highlights and other F1 videos among the thumbnails",
            width: 1200,
            height: 494,
            caption: 'Before: F1 videos all over the front page',
          },
          {
            src: '/projects/anti-f1-spoiler-active.webp',
            alt: "The same YouTube page with the extension blocking: the F1 videos are gone and the extension's popup says 18 items were removed",
            width: 1200,
            height: 503,
            caption: 'After: 18 F1 videos removed',
          },
        ],
      },
    },
    {
      // The site only loads on NTNU's network or VPN, so no link yet.
      // Screenshots taken 2026-11-18.
      slug: 'hcai-lab',
      name: 'HCAI Lab',
      kind: 'school',
      year: 2026,
      stack: ['React', 'Node', 'Express', 'MongoDB'],
      description:
        "A full-stack website for the HCAI lab at NTNU Gjøvik. It shows the lab's news, equipment and events, student portfolios, and the publications of the professors connected to the lab.",
      features: [
        'Automated news feed',
        'Moderation for equipment and events',
        'Student portfolios',
        "Professors' publications and how each one works with the lab",
      ],
      role: 'Full-stack, team project',
      links: [],
      // Add more screenshots to this list to get a carousel. Each one can also have
      // caption: '...' and href: 'https://...' (clicking the picture opens the link).
      visual: {
        kind: 'images',
        images: [
          {
            src: '/projects/hcai-lab.webp',
            alt: "The HCAI Lab website's front page: the lab's mission and links to people, news, events, equipment, portfolios and publications",
            width: 1200,
            height: 750,
          },
          {
            src: '/projects/hcai-lab-news.webp',
            alt: 'The News page: a feed of AI news articles, each with its date, a summary and a picture',
            width: 1200,
            height: 574,
            caption: 'The automated news feed',
          },
          {
            src: '/projects/hcai-lab-equipment.webp',
            alt: "The AI Equipment page: cards for the lab's PC, LOOI robot, 3D printer and sound equipment, each free to book",
            width: 1200,
            height: 574,
            caption: "The lab's equipment",
          },
          {
            src: '/projects/hcai-lab-equipment-booking.webp',
            alt: 'Booking the LOOI robot: a calendar with 18 to 20 November 2026 selected, and fields for name and email',
            width: 1200,
            height: 574,
            caption: 'Booking up to five working days',
          },
          {
            src: '/projects/hcai-lab-portfolio.webp',
            alt: 'The Portfolio page with a portfolio of the week and the list of student portfolios',
            width: 1200,
            height: 508,
            caption: 'Student portfolios',
          },
          {
            src: '/projects/hcai-lab-admin.webp',
            alt: 'The admin dashboard: counts of pending portfolios, articles to review, approved and total articles, a review queue and quick actions',
            width: 1200,
            height: 574,
            caption: 'The admin dashboard',
          },
          {
            src: '/projects/hcai-lab-admin-review.webp',
            alt: 'The admin review queue: a pending portfolio and new articles, each with approve and delete buttons',
            width: 1200,
            height: 576,
            caption: 'Approving content before it goes public',
          },
        ],
      },
    },
    {
      slug: 'poker-dice',
      name: 'Megaminds Poker Dice',
      kind: 'school',
      year: 2026,
      stack: ['MongoDB', 'Express', 'React', 'Node'],
      description: 'A full-stack MERN poker dice game built as a team for the Full-stack Web Development exam.',
      features: [
        "Dice rolled on the server, so players can't cheat",
        'Matchmaking and tournaments',
        'Elo rating leaderboard',
        'Comments, JWT login and admin pages',
        'Play as a guest or against the computer, no sign-up',
      ],
      role: 'Full-stack, team project',
      links: [{ label: 'Play the demo', href: 'https://spanish-poker-dice.vercel.app/' }],
      // Screenshots taken 2026-12-18 on the live site, playing the computer as a guest.
      visual: {
        kind: 'images',
        images: [
          {
            src: '/projects/poker-dice-table.webp',
            alt: 'A best of three match against the computer on a green felt table: five dice rolled to three aces, an 8 and a jack, with the turn timer and the match details',
            width: 1200,
            height: 750,
            caption: 'A quick match against the computer',
          },
          {
            src: '/projects/poker-dice-lobby.webp',
            alt: 'The lobby: open tables to join, games being played right now, the leaderboard and upcoming tournaments',
            width: 1200,
            height: 750,
            caption: 'The lobby, with live games and open tables',
          },
          {
            src: '/projects/poker-dice-leaderboard.webp',
            alt: 'The leaderboard ranked by Elo, with weekly change, wins and losses, win rate and games played',
            width: 1200,
            height: 750,
            caption: 'Elo leaderboard',
          },
        ],
      },
    },
    {
      slug: 'ruff-rest',
      name: 'Ruff Rest',
      kind: 'school',
      year: 2026,
      stack: ['TypeScript', 'React Native', 'Node', 'Express', 'SQLite', 'MQTT'],
      description:
        "A harness and phone app for training dogs to be home alone. The harness measures movement, so you can see when your dog is calm or restless while you're away.",
      features: [
        'Live graph of calm and restless time during a training session',
        'Movement data sent from the harness to a Raspberry Pi over MQTT',
        'A report after each session, with a tip for the next one',
        'Alerts when the dog is restless or the harness goes offline',
      ],
      role: 'React Native app, team project',
      links: [{ label: 'Code on GitHub', href: 'https://github.com/iselinch/ruff-rest' }],
      // Video and live view from iselinchantelle.no (a teammate), 2026-12-20; the graph is a still from the video.
      visual: {
        kind: 'images',
        tall: true,
        images: [
          {
            src: '/projects/ruff-rest-session-poster.webp',
            video: '/projects/ruff-rest-session.mp4',
            alt: 'The Ruff Rest app during a training session: a live graph that shows when the dog is calm and when it is restless',
            width: 540,
            height: 1204,
            caption: 'A training session in the app, sped up',
          },
          {
            src: '/projects/ruff-rest-graph.webp',
            alt: 'The session graph: calm for 4 seconds, then a restless stretch, then calm again for 11 seconds, the longest so far',
            width: 540,
            height: 1205,
            caption: 'Calm, then restless, then calm again',
          },
          {
            src: '/projects/ruff-rest-live.webp',
            alt: 'The web live view: the dog is restless right now, with a graph of its movement over the last five minutes',
            width: 800,
            height: 1054,
            caption: 'The live view of the movement data on the web',
          },
        ],
      },
    },
    {
      slug: 'gtr',
      name: 'GTR',
      kind: 'volunteer',
      year: '2025-27',
      stack: ['HTML', 'SCSS', 'JS', 'PHP'],
      description: 'Gjøvik Technology Racing',
      features: [
        'Displaying sponsors and partners',
        'Marketing the team with the website',
        'Team page showing the members',
      ],
      role: 'HTML website, team project',
      links: ['https://www.gjoviktech.no'],
      visual: {
        kind: 'images',
        images: [
          {
            src: '/projects/gtr-home.webp',
            alt: 'GTR racing homepage with the 2026 car',
            width: 1200,
            height: 576,
            caption: 'GTR homepage with the Aeroswan One, built for Shell Eco-marathon 2026 in Poland',
          },
        ]
      },
    },
    {
      slug: 'darling',
      name: 'Darling',
      kind: 'volunteer',
      year: '2026-27',
      stack: ['HTML', 'SCSS', 'React', 'Sanity'],
      description: 'Darling Student Association | Darling Linjeforening',
      features: [
        'Website for Design students at NTNU Gjøvik',
        'Marketing the association with the website',
        "Giving students and businesses information about Darling's events and services",
      ],
      role: 'React website, team lead',
      links: ['https://www.darlinglinjeforening.no'],
      visual: {
        kind: 'images',
        images: [
          {
            src: '/projects/darling-home.webp',
            alt: 'Darling Student Association Homepage',
            width: 1200,
            height: 574,
            caption: "Darling's homepage",
          },
        ]
      },
    },
  ],
  crew: [
    {
      org: 'Gjøvik Technology Racing',
      role: 'Web developer',
      logo: { src: '/sponsors/gtr.webp', alt: 'Gjøvik Technology Racing' },
      seasons: [25, 26, 27],
    },
    {
      org: 'Darling',
      role: 'Web committee leader',
      logo: { src: '/sponsors/darling.svg', alt: 'Darling' },
      seasons: [26, 27],
    },
    {
      org: 'NTNU',
      role: 'Student assistant',
      logo: { src: '/sponsors/ntnu.svg', alt: 'NTNU' },
      seasons: [26],
    },
    {
      org: 'NTNU',
      role: 'Reference group member',
      logo: { src: '/sponsors/ntnu.svg', alt: 'NTNU' },
      seasons: [24, 25, 26],
    },
  ],
}
