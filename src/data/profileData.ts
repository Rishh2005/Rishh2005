export interface StackCategory {
  id: string;
  label: string;
  title: string;
  summary: string;
  items: string[];
}

export interface SocialLink {
  label: string;
  handle: string;
  url: string;
}

export interface ExperienceItem {
  date: string;
  duration: string;
  role: string;
  company: string;
  type: string;
  location: string;
  logo: string;
  summary: string;
  skills: string;
}

export interface FeaturedProject {
  number: string;
  category: string;
  title: string;
  tags: string[];
  url: string;
}

export interface LiveProject {
  id: string;
  track: string;
  title: string;
  category: string;
  domain: string;
  liveUrl: string;
  repoUrl?: string;
  repoName?: string;
  language: string;
  accentHex: string;
  previewMode?: 'iframe' | 'poster';
  tagline?: string;
}

export interface HonorItem {
  title: string;
  detail: string;
}

export interface StatCardAsset {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  href: string;
}

export const GITHUB_GREENS = [
  { hex: '#161B22', label: 'L0' },
  { hex: '#0E4429', label: 'L1' },
  { hex: '#006D32', label: 'L2' },
  { hex: '#26A641', label: 'L3' },
  { hex: '#39D353', label: 'L4' },
];

export const PROFILE = {
  name: 'Rishabh Jain',
  username: 'Rishh2005',
  leetcodeUsername: 'Rishabh1913',
  role: 'AI, ML & Full-Stack Engineer',
  location: 'North East Delhi, India',
  email: 'omgrishh@gmail.com',
  phone: '+91 93113 08751',
  githubUrl: 'https://github.com/Rishh2005',
  linkedinUrl: 'https://www.linkedin.com/in/rishabh-jain2005/',
  leetcodeUrl: 'https://leetcode.com/u/Rishabh1913/',
  resumePdfUrl: '/assets/aistudio/Rishh_Latest_Resume_1ff55c99.pdf',
  bio: 'I build GenAI workflows, agentic systems, computer vision tools, and full-stack web apps designed to hold up in production — not just inside notebooks.',
};

export const LEETCODE_SNAPSHOT = {
  total: 86,
  easy: 54,
  medium: 22,
  hard: 10,
  cardUrl:
    'https://leetcard.jacoblin.cool/Rishabh1913?theme=dark&font=DM%20Mono&ext=heatmap',
};

export const EXPERIENCE_ITEMS: ExperienceItem[] = [
  {
    date: 'Dec 2026 — Present',
    duration: '1 mo',
    role: 'AI Content Reviewer',
    company: 'Miraquill (Formerly Mirakee)',
    type: 'Internship',
    location: 'Remote',
    logo: '/assets/aistudio/image_851bf041.png',
    summary:
      'Reviewing AI-generated content and refining prompt workflows for quality and tone.',
    skills: 'AI Prompting · Artificial Intelligence',
  },
  {
    date: 'Aug 2026 — Nov 2026',
    duration: '4 mos',
    role: 'AI & Machine Learning',
    company: 'Curelex Healthtech',
    type: 'Internship',
    location: 'Prayagraj, Uttar Pradesh · Remote',
    logo: '/assets/aistudio/image_1d2d31da.png',
    summary:
      'Developed AI and machine-learning workflows that reduced repetitive manual effort by 75%. Packaged backend services with Docker and Kubernetes for reliable, scalable deployments in a live application.',
    skills: 'Machine Learning · Docker · Kubernetes',
  },
  {
    date: 'Jul 2026 — Oct 2026',
    duration: '4 mos',
    role: 'Artificial Intelligence Intern',
    company: 'FlyRank AI',
    type: 'Internship',
    location: 'Remote',
    logo: '/assets/aistudio/image_12c36a39.png',
    summary:
      'Explored next-gen AI search ecosystems and built practical workflows connecting web architecture to LLMs while optimizing retrieval prompt structures.',
    skills: 'Prompt Engineering · LLM Workflows · Problem Solving',
  },
  {
    date: 'May 2026 — Oct 2026',
    duration: '6 mos',
    role: 'Contributor',
    company: 'GirlScript Summer of Code',
    type: 'Part-time',
    location: 'Delhi, India · Remote',
    logo: '/assets/aistudio/image_1ebbcfd5.png',
    summary:
      'Secured Rank 2 nationwide in the AI Agent Track (GSSoC ’26). Designed, debugged, and refined multi-agent workflows across open-source AI systems.',
    skills: 'Multi-Agent AI · Open Source · Pull Requests',
  },
  {
    date: 'Jul 2025 — Aug 2025',
    duration: '2 mos',
    role: 'AI & Sustainability Intern',
    company: '1M1B (1 Million for 1 Billion)',
    type: 'Internship',
    location: 'Remote',
    logo: '/assets/aistudio/image_2b951e65.png',
    summary:
      'Worked on a real-world environmental problem-solving project using Tableau and data visualization while exploring green tech and Net Zero initiatives.',
    skills: 'Tableau · Data Visualization · Sustainability',
  },
  {
    date: 'Jun 2025 — Jul 2025',
    duration: '2 mos',
    role: 'Web Developer',
    company: 'BOOST STAR Experts',
    type: 'Internship',
    location: 'Chhattisgarh, India · Remote',
    logo: '/assets/aistudio/image_02c69a8c.png',
    summary:
      'Built and launched responsive client web projects focused on user requirements, modern UI animations, and REST API integrations.',
    skills: 'Web Development · REST APIs · UI Engineering',
  },
];

export const FEATURED_PROJECTS: FeaturedProject[] = [
  {
    number: '01',
    category: 'Automated Hiring',
    title: 'Candidate Screener',
    tags: ['Python', 'Flask', 'ML', 'Docker'],
    url: 'https://github.com/Rishh2005/Candidate-Screener',
  },
  {
    number: '02',
    category: 'AI Waste Analytics',
    title: 'CompostIQ',
    tags: ['Python', 'LLM', 'Tableau'],
    url: 'https://github.com/Rishh2005/CompostIQ',
  },
  {
    number: '03',
    category: 'Healthcare AI',
    title: 'MediCard',
    tags: ['React.js', 'Python', 'Maps API'],
    url: 'https://github.com/Rishh2005/Medicard',
  },
  {
    number: '04',
    category: 'Industrial Safety',
    title: 'Eco Track',
    tags: ['React.js', 'Flask', 'SQLite'],
    url: 'https://github.com/Rishh2005/Eco-Track',
  },
];

export const LIVE_PROJECTS: LiveProject[] = [
  {
    id: 'healthconnect',
    track: 'A1',
    title: 'HealthConnect',
    category: 'Healthcare Platform',
    domain: 'healthconnect-3.vercel.app',
    liveUrl: 'https://healthconnect-3.vercel.app',
    repoUrl: 'https://github.com/Rishh2005/Healthconnect-system',
    repoName: 'Healthconnect-system',
    language: 'TypeScript',
    accentHex: '#39D353',
  },
  {
    id: 'candidate-screener',
    track: 'A2',
    title: 'Candidate Screener',
    category: 'Automated Hiring',
    domain: 'candidate-screener.streamlit.app',
    liveUrl: 'https://candidate-screener.streamlit.app/',
    repoUrl: 'https://github.com/Rishh2005/Candidate-Screener',
    repoName: 'Candidate-Screener',
    language: 'Python',
    accentHex: '#39D353',
    previewMode: 'poster',
    tagline: 'ML resume parser, shortlisting pipeline & interview scheduler.',
  },
  {
    id: 'medicard',
    track: 'A3',
    title: 'MediCard',
    category: 'Cross-Border Healthcare',
    domain: 'medixcard.netlify.app',
    liveUrl: 'https://medixcard.netlify.app',
    repoUrl: 'https://github.com/Rishh2005/Medicard',
    repoName: 'Medicard',
    language: 'TypeScript',
    accentHex: '#26A641',
    previewMode: 'poster',
    tagline: 'AI medical navigation & HL7 FHIR interoperable health identity.',
  },
  {
    id: 'veera-fragrances',
    track: 'A4',
    title: 'Veera Fragrances',
    category: 'E-Commerce & Brand',
    domain: 'veera-xi.vercel.app',
    liveUrl: 'https://veera-xi.vercel.app',
    language: 'Web',
    accentHex: '#39D353',
  },
  {
    id: 'paryati',
    track: 'A5',
    title: 'Paryati',
    category: 'Cultural Travel',
    domain: 'paryati.lovable.app',
    liveUrl: 'https://paryati.lovable.app',
    language: 'React',
    accentHex: '#26A641',
  },
  {
    id: 'pixel-dash',
    track: 'A6',
    title: 'Pixel Dash',
    category: 'Retro Platformer',
    domain: 'make-playable-worlds.lovable.app',
    liveUrl: 'https://make-playable-worlds.lovable.app',
    language: 'Game',
    accentHex: '#39D353',
  },
  {
    id: 'paper-throw',
    track: 'A7',
    title: 'Paper Throw',
    category: 'Arcade Web Game',
    domain: 'corporate-trash.netlify.app',
    liveUrl: 'https://corporate-trash.netlify.app/',
    repoUrl: 'https://github.com/Rishh2005/Paper-Throw',
    repoName: 'Paper-Throw',
    language: 'HTML / JS',
    accentHex: '#26A641',
  },
  {
    id: 'kidrove',
    track: 'A8',
    title: 'KidRove',
    category: 'AI & Robotics EdTech',
    domain: 'internship-task-eight-orpin.vercel.app',
    liveUrl: 'https://internship-task-eight-orpin.vercel.app/',
    repoUrl: 'https://github.com/Rishh2005/Kid-Drove-Redesign-task',
    repoName: 'Kid-Drove-Redesign-task',
    language: 'TypeScript',
    accentHex: '#39D353',
  },
  {
    id: 'flower-for-you',
    track: 'A9',
    title: 'Flower For You',
    category: 'Interactive Canvas',
    domain: 'flower-wand-garden-main.vercel.app',
    liveUrl: 'https://flower-wand-garden-main.vercel.app/',
    repoUrl: 'https://github.com/Rishh2005/Flower-For-You',
    repoName: 'Flower-For-You',
    language: 'TypeScript',
    accentHex: '#26A641',
  },
  {
    id: 'gracias-living',
    track: 'A10',
    title: 'Gracias Living',
    category: 'Management OS',
    domain: 'gracias-living-management-system.vercel.app',
    liveUrl: 'https://gracias-living-management-system.vercel.app',
    repoUrl: 'https://github.com/Rishh2005/Gracias-Living-Management-System-',
    repoName: 'Gracias-Living-Management-System-',
    language: 'TypeScript',
    accentHex: '#39D353',
  },
];

export const EDUCATION = {
  school: 'Teerthanker Mahaveer University, Moradabad, Uttar Pradesh',
  degree: 'Bachelor of Technology in Computer Science',
  specialization: 'Artificial Intelligence, Machine Learning & Deep Learning',
  cgpa: '7.8 / 10',
  period: '2023 — 2027 (Expected)',
  coursework: [
    'Data Structures & Algorithms',
    'Machine Learning',
    'Deep Learning',
    'Database Management Systems',
    'Big Data',
    'Computer Networks',
  ],
};

export const HONORS: HonorItem[] = [
  {
    title: 'GirlScript Summer of Code (GSSoC 2026)',
    detail:
      'Top 2 National Rank (AI Agent Track) among 5,000 participants for building stateful AI workflows.',
  },
  {
    title: '40+ National Hackathons',
    detail:
      'Team Lead (“Code With Bugs”); Finalist in Internal Smart India Hackathon & EY Techathon.',
  },
  {
    title: 'Algorand Blockchain Competition',
    detail:
      'Global Semi-Finalist for decentralized Web3 application design.',
  },
];

export const CERTIFICATIONS = [
  'Generative AI — Microsoft & LinkedIn Career Essentials',
  'Generative AI — Google Gen AI Academy',
  'Neural Networks & Machine Learning — IBM',
  'Python Essentials 1 & 2 — Cisco',
];

export const SOCIAL_LINKS: SocialLink[] = [
  {
    label: 'GitHub',
    handle: '@Rishh2005',
    url: 'https://github.com/Rishh2005',
  },
  {
    label: 'LinkedIn',
    handle: 'rishabh-jain2005',
    url: 'https://www.linkedin.com/in/rishabh-jain2005/',
  },
  {
    label: 'LeetCode',
    handle: 'Rishabh1913',
    url: 'https://leetcode.com/u/Rishabh1913/',
  },
  {
    label: 'HackerRank',
    handle: 'rishabhjain1175',
    url: 'https://www.hackerrank.com/profile/rishabhjain1175',
  },
  {
    label: 'Instagram',
    handle: '@rishh.hehe',
    url: 'https://www.instagram.com/rishh.hehe/',
  },
];

export const STACK_CATEGORIES: StackCategory[] = [
  {
    id: 'languages',
    label: 'Languages',
    title: 'Languages',
    summary: 'Core programming, scripting, markup, and query languages.',
    items: ['Python', 'C++', 'C', 'Java', 'JavaScript', 'HTML', 'CSS', 'SQL'],
  },
  {
    id: 'ai-ml',
    label: 'AI / ML',
    title: 'AI & ML Frameworks',
    summary: 'Agentic workflows, LLM fine-tuning, vision, and modeling.',
    items: [
      'TensorFlow',
      'PyTorch',
      'Scikit-learn',
      'LangChain',
      'LangGraph',
      'OpenCV',
      'MediaPipe',
      'Pandas',
      'NumPy',
      'LLM Fine-Tuning',
      'Prompt Engineering',
      'Agentic Workflows',
    ],
  },
  {
    id: 'web',
    label: 'Web',
    title: 'Web & Backend',
    summary: 'Modern full-stack frameworks, APIs, and responsive UI.',
    items: [
      'Next.js',
      'React.js',
      'Node.js',
      'Express.js',
      'Flask',
      'REST APIs',
      'Tailwind CSS',
    ],
  },
  {
    id: 'tools',
    label: 'Tools',
    title: 'Tools, Databases & Concepts',
    summary: 'Data stores, containers, analytics, and CS fundamentals.',
    items: [
      'MongoDB',
      'PostgreSQL',
      'SQLite',
      'Git',
      'GitHub',
      'Docker',
      'Kubernetes',
      'Postman',
      'Tableau',
      'Figma',
      'DSA & OOP',
    ],
  },
];

export const STAT_CARDS: StatCardAsset[] = [
  {
    id: 'github-stats',
    title: 'GitHub Overview',
    subtitle: 'Commits, pull requests, issues, and stars summary',
    imageUrl:
      'https://github-readme-stats-fast.vercel.app/api?username=Rishh2005&show_icons=true&count_private=true&include_all_commits=true&bg_color=0D1117&title_color=39D353&text_color=C9D1D9&icon_color=26A641&border_color=21262D&border_radius=8&custom_title=GitHub%20Overview',
    href: 'https://github.com/Rishh2005',
  },
  {
    id: 'top-langs',
    title: 'Top Languages',
    subtitle: 'Languages across public repositories',
    imageUrl:
      'https://github-readme-stats-fast.vercel.app/api/top-langs/?username=Rishh2005&layout=compact&langs_count=8&bg_color=0D1117&title_color=39D353&text_color=C9D1D9&border_color=21262D&border_radius=8&custom_title=Top%20Languages',
    href: 'https://github.com/Rishh2005',
  },
  {
    id: 'streak-stats',
    title: 'GitHub Streak',
    subtitle: 'Daily commit consistency and longest streak',
    imageUrl:
      'https://streak-stats.demolab.com?user=Rishh2005&background=0D1117&border=21262D&stroke=21262D&ring=26A641&fire=39D353&currStreakNum=E6EDF3&currStreakLabel=39D353&sideNums=E6EDF3&sideLabels=8B949E&dates=6E7681&border_radius=8',
    href: 'https://github.com/Rishh2005',
  },
  {
    id: 'activity-graph',
    title: 'Contribution Activity',
    subtitle: 'Rolling commit activity over recent months',
    imageUrl:
      'https://github-readme-activity-graph.ashutosh-dwivedi0710.workers.dev/graph?username=Rishh2005&bg_color=0D1117&color=8B949E&line=26A641&point=39D353&area=true&area_color=0E4429&hide_border=false&border_color=21262D&radius=8&line_curve=natural&custom_title=Contribution%20Activity',
    href: 'https://github.com/Rishh2005',
  },
];
