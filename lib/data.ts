// ============================================================================
// EDIT JOHN VINCENT ROMARATE'S MAGAZINE DATA HERE IN VS CODE
// - Put his photos in /public (e.g. /public/jvr.jpg & /public/jvr-alt.jpg)
// - Update any headlines, bio, projects, credits, skills, or links below
// ============================================================================

export interface SocialLinks {
  github: string;
  facebook: string;
  email: string;
}

export interface ProfileData {
  fullName: string;
  masthead: string;
  issueNumber: string;
  edition: string;
  alias: string;
  role: string;
  coverHeadline: string;
  pullQuote: string;
  bioLead: string;
  bioBody: string;
  location: string;
  status: string;
  primaryPhoto: string;
  secondaryPhoto: string;
  socials: SocialLinks;
}

export interface LookbookDrop {
  id: string;
  pageNo: string;
  issueTag: string;
  title: string;
  subtitle: string;
  description: string;
  tech: string[];
  liveUrl: string;
  repoUrl: string;
  highlight: string;
  year: string;
}

export interface PressCredit {
  id: string;
  period: string;
  role: string;
  org: string;
  location: string;
  summary: string;
  highlights: string[];
}

export interface EditorialIndex {
  id: string;
  category: string;
  items: string[];
}

export interface PortfolioData {
  profile: ProfileData;
  coverCalloutsLeft: { kicker: string; text: string }[];
  coverCalloutsRight: { kicker: string; text: string }[];
  projects: LookbookDrop[];
  credits: PressCredit[];
  skills: EditorialIndex[];
}

export const PORTFOLIO_DATA: PortfolioData = {
  profile: {
    fullName: 'JOHN VINCENT ROMARATE',
    masthead: 'ROMARATE',
    issueNumber: 'ISSUE NO. 01 // VOL. 26',
    edition: 'THE YOUNG STUNNA EDITION',
    alias: 'COOL // CREATIVE DEV',
    role: 'CREATIVE FULL-STACK DEVELOPER',
    coverHeadline: 'COLD CODE. CLEAN VISION. ZERO NOISE.',
    pullQuote:
      '“Good software works. Great digital craft walks into the room and owns the whole aesthetic.”',
    bioLead:
      'Bridging bold streetwear art direction with razor-sharp Next.js and TypeScript engineering.',
    bioBody:
      'John Vincent Romarate builds high-contrast web experiences that feel like limited-edition drops rather than generic templates. Obsessed with typography, micro-interactions, and clean full-stack architecture, he turns ambitious concepts into unforgettable digital products that run effortlessly on every screen.',
    location: 'PHILIPPINES — WORLDWIDE',
    status: 'BOOKING 2026 PROJECTS',
    primaryPhoto: '/jvr.jpg',
    secondaryPhoto: '/jvr-alt.jpg',
    socials: {
      github: 'https://github.com/jv-romarate',
      facebook: 'https://www.facebook.com/romarate.vincent',
      email: 'johnvincent.romarate@gmail.hcdc.edu.ph',
   },
  },
  coverCalloutsLeft: [
    {
      kicker: 'COVER STORY // P.02',
      text: 'THE COOL EDITION: JOHN VINCENT ROMARATE',
    },
    {
      kicker: 'EXCLUSIVE // P.04',
      text: 'INSIDE THE ARCHIVE: 04 DIGITAL DROPS BUILT WITH NEXT.JS',
    },
  ],
  coverCalloutsRight: [
    {
      kicker: 'CENTERFOLD // P.06',
      text: 'CENTERFOLD HOOPS — INTERACTIVE 3-POINT SHOOTOUT',
    },
    {
      kicker: 'CREDITS // P.08',
      text: 'THE COME UP: EXPERIENCE, STUDIO WORK & COLLABORATIONS',
    },
  ],
  projects: [
    {
      id: 'drop-1',
      pageNo: '01',
      issueTag: 'SOCIAL // E-COMMERCE',
      title: 'COURT CONNECT',
      subtitle: 'Finding basketball courts feels easier than ever with a social-first web app built for streetballers.',
      description:
        'Developed a platform that connects basketball players with local courts, featuring real-time court availability, user-generated reviews, and a social feed for sharing highlights and organizing pick-up games.',
      tech: ['HTML', 'CSS', 'JavaScript',],
      liveUrl: '',
      repoUrl: '',
      highlight: '99 LIGHTHOUSE SCORE',
      year: '2026',
    },

    {
      id: 'drop-2',
      pageNo: '02',
      issueTag: 'SOCIAL // E-COMMERCE',
      title: 'CROSSIAN CARE',
      subtitle: 'Crossian Care is designed to bring the infirmary into the digital space.',
      description:
        'This website serves as a comprehensive platform for healthcare services, providing users with easy access to medical information, appointment scheduling, and telehealth consultations.',
      tech: ['HTML', 'CSS', 'JavaScript',],
      liveUrl: '',
      repoUrl: '',
      highlight: '97 LIGHTHOUSE SCORE',
      year: '2026',
    },
  ],
  credits: [
    {
      id: 'cr-1',
      period: '2025 — PRESENT',
      role: 'B.S. INFORMATION TECHNOLOGY',
      org: 'HOLY CROSS OF DAVAO COLLEGE',
      location: 'PHILIPPINES',
      summary:
        'Built a strong foundation in web engineering, databases, and interactive product craft.',
      highlights: [
        'Current student specializing in full-stack development and UI/UX design.',
        
      ],
    },
    {
      id: 'cr-2',
      period: '2024 (80HRS)',
      role: 'IT ASSISTANT / INTERN',
      org: 'BARANGAY STAFF',
      location: 'BARANGAY 5-A, BANGKEROHAN, DAVAO CITY, PHILIPPINES',
      summary:
        'Assisted in the development and maintenance of local government websites, ensuring accessibility and user-friendly interfaces.',
      highlights: [
        'Developed and maintained the official website for Barangay 5-A, enhancing community engagement through digital platforms.',
        'Implemented responsive design techniques to ensure the website was accessible on various devices, improving user experience for residents.',
      ],
    },
  ],
  skills: [
    {
      id: 'idx-1',
      category: '01 / FRONTEND & VISUALS',
      items: ['Tailwind CSS', 'CSS'],
    },
    {
      id: 'idx-2',
      category: '02 / BACKEND & SYSTEMS',
      items: ['Firebase', 'SQL'],
    },
  ],
};
