import type { Shot } from '../render/carousel'
import type { SpaCorner } from '../render/about/spa'
// About page content: everything shown on /about.

export interface Stop {
  id: 'ni' | 'vestnes' | 'apprentice' | 'ntnu' | 'gtr' | 'berlin' | 'assistant' | 'award' | 'dyplink' | 'darling' | 'india' | 'unknown'
  name: string
  line: string
  year: string
  status: 'driven' | 'next'
  /** An award: the turn gets a trophy on the map and in the list. */
  award?: boolean
  /** The purple fastest-lap stopwatch, on the map and in the list: a little joke for the shortest job. */
  fastestLap?: boolean
  /** Pin this turn to one of Spa's named corners. Turns without one are spaced evenly between. */
  corner?: SpaCorner
}

export interface Ticket {
  team: string
  /** Picks the sport icon on the stub and the word on its back. */
  league: 'F1' | 'Football' | 'Hockey' | 'NBA' | 'MLB'
  /** One line under the team name; leave it '' for none. */
  fact: string
  /** [ticket, accent]: the stub's background and the band along its bottom edge. */
  colors: [string, string]
  /** Optional team logo (a file in public/sports/), drawn to suit the stub's colour. */
  logo?: { src: string; width: number; height: number }
  /** A hidden easter egg on this ticket (client/eggs.ts). */
  egg?: 'thunder' | 'max'
}

/** A game on the "Games I'm playing" list. */
export interface Game {
  name: string
  /** Shown under the name. */
  genre: string
  /**
   * Optional picture: a file in public/games/ (WebP, square works best; it is cropped to a
   * square). Without one, the row shows the game's initials instead.
   */
  image?: string
  /** A hidden easter egg on this game's picture (client/eggs.ts). */
  egg?: 'league' | 'f1'
}

/** A photo (portrait, Piper's carousel): src, alt, pixel size, optional caption and link. */
export type Photo = Shot

export interface About {
  /** The big hello at the top of the page. */
  greeting: string
  /** A few lines on who you are, under the greeting. */
  bio: string
  intro: string
  /** Optional portrait beside the greeting. */
  photo?: Photo
  /** Full name, shown on the driver card under the map. */
  name: string
  /** Birth date (YYYY-MM-DD). When set, the driver card shows the age, worked out on each build. */
  born?: string
  stops: Stop[]
  alsoOnTheWay: string[]
  setup: { wheel: string; sims: string[]; track: string }
  tickets: Ticket[]
  games: Game[]
  /** The Piper card is a photo carousel; it only appears once there are photos. */
  pet: { name: string; breed: string; tagline: string; photos: Photo[] }
  gjovik: { lat: number; lon: number }
}

export const about: About = {
  greeting: "Hi, I'm Ben",
  bio: "I'm a web development student at NTNU Gjøvik. I'm Irish and have been living in Norway since 2009. I build websites for Gjøvik Technology Racing and lead the web committee at Darling, and in my spare time I love to play video games, watch sports and build things.",
  intro:
    "Here's how I got here, laid out as a lap of Spa. Each corner is a stop along the way.",
  photo: { src: '/about/ben.webp', alt: 'Ben in a maroon hoodie, smiling at the camera', width: 440, height: 440 },
  name: 'Ben Hughes-Tretnes',
  born: '2003-02-19',
  // The lap of Spa, in order. A turn with `corner` sits on that corner; the rest are spaced between.
  stops: [
    { id: 'ni', name: 'Ireland', line: 'Where I am from', year: '', status: 'driven', corner: 'La Source' },
    { id: 'vestnes', name: 'Vestnes', line: 'When I first moved to Norway', year: '2009', status: 'driven' },
    { id: 'apprentice', name: 'IT apprenticeship', line: 'Apprentice and trade certificate at Romsdal VGS', year: '2021–23', status: 'driven', corner: 'Eau Rouge' },
    { id: 'ntnu', name: 'NTNU Gjøvik', line: 'Bachelor in web development', year: '2024–27', status: 'driven', corner: 'Les Combes' },
    { id: 'gtr', name: 'Gjøvik Technology Racing', line: 'Web developer', year: '2025–', status: 'driven' },
    { id: 'berlin', name: 'Berlin', line: 'Study visit with my class', year: '2025', status: 'driven' },
    { id: 'darling', name: 'Darling', line: 'Web committee leader', year: '2026–27', status: 'driven' },
    { id: 'award', name: 'Marketer of the Year', line: 'Gjøvik Technology Racing', year: '2026', status: 'driven', award: true },
    { id: 'assistant', name: 'NTNU', line: 'Student assistant in web coding and interactive design', year: '2026', status: 'driven' },
    { id: 'dyplink', name: 'Dyplink AS', line: 'Full-stack internship with a project from planning to MVP', year: 'Aug–Sep 2026', status: 'driven', fastestLap: true },
    { id: 'india', name: 'Goa, India', line: 'Bachelor thesis for Mjøsbil, working with Kilowott', year: 'Jan 2027', status: 'next', corner: 'Turn 18' },
    { id: 'unknown', name: '???', line: 'Who knows what is next', year: '', status: 'next', corner: 'Start/finish' },
  ],
  alsoOnTheWay: [
    'Shop assistant at XL-Dale Malo (summers 2017–21)',
    'High School Diploma at Molde VGS (2023–24)',
  ],
  setup: {
    wheel: 'Logitech G29, on a desk (Student Life Deluxe)',
    sims: ['F1', 'Assetto Corsa Competizione', 'Le Mans Ultimate'],
    track: 'Monaco',
  },
  // Teams I follow, as ticket stubs. Red Bull Racing's logo had
  // its navy background cut out, and the Padres SD is recoloured white to show on the brown stub.
  tickets: [
    {
      team: 'Red Bull Racing',
      league: 'F1',
      fact: '',
      colors: ['#121F45', '#ffc906'],
      logo: { src: '/sports/red-bull-racing.webp', width: 150, height: 72 },
      egg: 'max',
    },
    {
      team: 'OKC Thunder',
      league: 'NBA',
      fact: '',
      colors: ['#007ac1', '#ef3b24'],
      logo: { src: '/sports/okc-thunder.svg', width: 247, height: 227 },
      egg: 'thunder',
    },
    {
      team: 'Gjøvik Hockey',
      league: 'Hockey',
      fact: '',
      colors: ['#14284b', '#f2b51d'],
      logo: { src: '/sports/gjovik-hockey.webp', width: 106, height: 96 },
    },
    {
      team: 'San Diego Padres',
      league: 'MLB',
      fact: '',
      colors: ['#2f241d', '#ffc425'],
      logo: { src: '/sports/padres.webp', width: 76, height: 96 },
    },
    // To add a football team: copy these lines, remove the // marks and fill them in.
    // The logo line is optional; put the image in public/sports/ and give its pixel size.
    // {
    //   team: 'Team name',
    //   league: 'Football',
    //   fact: 'One line about them',
    //   colors: ['#000000', '#ffffff'],
    //   logo: { src: '/sports/team.webp', width: 96, height: 96 },
    // },
  ],
  // Games I'm playing at the moment. Pictures live in public/games/ (square WebP, 144 x 144).
  games: [
    { name: 'League of Legends', genre: 'MOBA', image: '/games/league-of-legends.webp', egg: 'league' },
    { name: 'Counter-Strike 2', genre: 'FPS', image: '/games/counter-strike-2.webp' },
    { name: 'Barotrauma', genre: 'Co-op survival', image: '/games/barotrauma.webp' },
    { name: 'Football Manager 27', genre: 'Management', image: '/games/football-manager.webp' },
    { name: 'Beat Saber', genre: 'VR rhythm', image: '/games/beat-saber.webp' },
    { name: 'F1 26', genre: 'Sim racing', image: '/games/f1-26.svg', egg: 'f1' },
    { name: 'Assetto Corsa Competizione', genre: 'Sim racing', image: '/games/assetto-corsa-competizione.webp' },
    { name: 'Le Mans Ultimate', genre: 'Sim racing', image: '/games/le-mans-ultimate.webp' },
  ],
  // Piper's photos, in carousel order. WebP.
  pet: {
    name: 'Piper',
    breed: 'Jack Russell',
    tagline: 'the best dog ever!',
    photos: [
      {
        src: '/piper/grass.webp',
        alt: 'Piper running through tall grass and dandelions',
        width: 480,
        height: 480,
        caption: 'Piper at full speed',
      },
      {
        src: '/piper/puppy.webp',
        alt: 'Piper as a puppy in a green knitted jumper',
        width: 480,
        height: 480,
        caption: 'Puppy Piper, dressed and ready for winter',
      },
      {
        src: '/piper/garden.webp',
        alt: 'Piper lying on the lawn with a frisbee, eyeing a football',
        width: 480,
        height: 480,
        caption: 'Piper playing in the garden',
      },
      {
        src: '/piper/sofa.webp',
        alt: 'Piper on her back on the sofa, up close, with a paw in the frame',
        width: 480,
        height: 637,
        caption: 'Probably the coolest picture I have ever taken',
      },
    ],
  },
  gjovik: { lat: 60.7957, lon: 10.6915 },
}
