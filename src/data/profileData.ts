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
  role: string;
  company: string;
  highlights: string[];
}

export interface FeaturedProject {
  category: string;
  title: string;
  description: string;
  tags: string[];
  url: string;
}

export interface StatCardAsset {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  href: string;
}

export const PROFILE = {
  name: 'Rishabh Jain',
  username: 'Rishh2005',
  role: 'AI & ML engineering student · Full-stack builder',
  location: 'Delhi, India',
  email: 'omgrishh@gmail.com',
  phone: '+91 93113 08751',
  githubUrl: 'https://github.com/Rishh2005',
  bio: 'I’m Rishabh Jain — building GenAI workflows, computer vision tools, and full-stack web products designed to hold up outside notebooks.',
  funFact: 'Most of my best commits happen after midnight.',
};

export const EXPERIENCE_ITEMS: ExperienceItem[] = [
  {
    date: 'Jul — Aug 2025',
    role: 'AI & Sustainability Intern',
    company: '1M1B — 1 Million for 1 Billion',
    highlights: [
      'Architected data-driven solutions for sustainability challenges, improving waste tracking and data accuracy.',
      'Built Tableau dashboards for environmental metrics and operational decisions.',
      'Presented solutions to global industry leaders and cross-functional teams.',
    ],
  },
  {
    date: 'Jun — Jul 2025',
    role: 'Web Developer Intern',
    company: 'BOOST STAR Experts',
    highlights: [
      'Engineered and launched responsive, client-facing applications with the MERN stack for scalable business platforms.',
      'Translated stakeholder needs and requirement-gap analysis into clear technical specifications.',
    ],
  },
];

export const FEATURED_PROJECTS: FeaturedProject[] = [
  {
    category: 'AI industrial platform',
    title: 'Eco Track',
    description:
      'End-to-end mining-sector platform monitoring environmental impact and occupational safety with automated ML hazard alerts.',
    tags: ['React.js', 'Python / Flask', 'ML / SQLite'],
    url: 'https://github.com/Rishh2005/Eco-Track',
  },
  {
    category: 'Analytics engine',
    title: 'CompostIQ',
    description:
      'Intelligent analysis of decomposition-efficiency metrics with practical recommendations for municipal waste optimization.',
    tags: ['Python', 'Machine Learning', 'Tableau'],
    url: 'https://github.com/Rishh2005/CompostIQ',
  },
  {
    category: 'Computer vision & AI',
    title: 'HealthConnect',
    description:
      'Neural-network disease prediction paired with OpenCV and MediaPipe vision tools for wellness and biomechanics tracking.',
    tags: ['TensorFlow', 'Deep Learning', 'OpenCV', 'MediaPipe'],
    url: 'https://github.com/Rishh2005/Healthconnect',
  },
];

export const EDUCATION = {
  degree: 'Bachelor of Technology in Computer Science',
  detail: 'Specialization in AI, Machine Learning & Deep Learning · Moradabad, Uttar Pradesh',
  period: '2023 — 2027 · Pursuing',
};

export const CERTIFICATIONS = [
  'Generative AI — Microsoft / LinkedIn & Google Gen AI Academy',
  'Neural Networks & Machine Learning — IBM',
  'Python Essentials 1 & 2 — Cisco',
  'Infosys Foundation Certifications',
];

export const SOCIAL_LINKS: SocialLink[] = [
  {
    label: 'GitHub',
    handle: '@Rishh2005',
    url: 'https://github.com/Rishh2005',
  },
  {
    label: 'LinkedIn',
    handle: 'rishabh-jain',
    url: 'https://www.linkedin.com/in/rishabh-jain-625955293/',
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
    id: 'ai-ml',
    label: 'AI / ML',
    title: 'AI, ML & Data',
    summary: 'LLMs, agentic pipelines, vision tools, and classical modeling.',
    items: [
      'Python',
      'PyTorch',
      'TensorFlow',
      'LangGraph',
      'LangChain',
      'OpenCV',
      'MediaPipe',
      'scikit-learn',
      'NumPy',
      'Pandas',
    ],
  },
  {
    id: 'languages',
    label: 'Languages',
    title: 'Languages & Web',
    summary: 'Full-stack frameworks, REST APIs, and systems languages.',
    items: [
      'JavaScript',
      'Java',
      'C++',
      'C',
      'R',
      'Django',
      'Flask',
      'HTML5',
      'CSS3',
      'Tailwind CSS',
    ],
  },
  {
    id: 'databases',
    label: 'Databases',
    title: 'Databases & Cloud',
    summary: 'Storage engines, cloud platforms, and deployment basics.',
    items: [
      'PostgreSQL',
      'MySQL',
      'SQLite',
      'Oracle',
      'Google Cloud',
      'Firebase',
      'Docker',
    ],
  },
  {
    id: 'tools',
    label: 'Tools',
    title: 'Workflow & Leadership',
    summary: 'Day-to-day tooling, design, and shipping under deadlines.',
    items: [
      'Git & GitHub',
      'Postman',
      'Tableau',
      'Figma',
      'VS Code',
      'Pygame & Panda3D',
    ],
  },
];

export const README_STAT_CARDS: StatCardAsset[] = [
  {
    id: 'github-stats',
    title: 'GitHub Overview',
    subtitle: 'Commits, pull requests, issues, and stars summary',
    imageUrl:
      'https://github-readme-stats-fast.vercel.app/api?username=Rishh2005&show_icons=true&count_private=true&include_all_commits=true&bg_color=0B100D&title_color=8FC7A9&text_color=C9D5CE&icon_color=4E9A74&border_color=1E2E25&border_radius=10&custom_title=GitHub%20Overview',
    href: 'https://github.com/Rishh2005',
  },
  {
    id: 'top-langs',
    title: 'Top Languages',
    subtitle: 'Languages across public repositories',
    imageUrl:
      'https://github-readme-stats-fast.vercel.app/api/top-langs/?username=Rishh2005&layout=compact&langs_count=8&bg_color=0B100D&title_color=8FC7A9&text_color=C9D5CE&border_color=1E2E25&border_radius=10&custom_title=Top%20Languages',
    href: 'https://github.com/Rishh2005',
  },
  {
    id: 'streak-stats',
    title: 'GitHub Streak',
    subtitle: 'Daily commit consistency and longest streak',
    imageUrl:
      'https://streak-stats.demolab.com?user=Rishh2005&background=0B100D&border=1E2E25&stroke=1E2E25&ring=4E9A74&fire=8FC7A9&currStreakNum=E6EFEA&currStreakLabel=8FC7A9&sideNums=E6EFEA&sideLabels=94A89C&dates=687D70&border_radius=10',
    href: 'https://github.com/Rishh2005',
  },
  {
    id: 'activity-graph',
    title: 'Contribution Activity',
    subtitle: 'Served via the working Cloudflare Worker mirror (replaces the paused Vercel endpoint)',
    imageUrl:
      'https://github-readme-activity-graph.ashutosh-dwivedi0710.workers.dev/graph?username=Rishh2005&bg_color=0B100D&color=94A89C&line=4E9A74&point=8FC7A9&area=true&area_color=1D3A2B&hide_border=false&border_color=1E2E25&radius=10&line_curve=natural&custom_title=Contribution%20Activity',
    href: 'https://github.com/Rishh2005',
  },
];
