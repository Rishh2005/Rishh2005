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
  role: 'AI, ML & Full-Stack Engineer',
  location: 'Delhi, India',
  email: 'omgrishh@gmail.com',
  phone: '+91 93113 08751',
  githubUrl: 'https://github.com/Rishh2005',
  portfolioUrl: 'https://flyrankwebresumerishabh.netlify.app/',
  bio: 'I build GenAI workflows, computer vision systems, and full-stack web products designed to hold up outside notebooks.',
  funFact: 'Technical Lead at Code With Bugs · 40+ national hackathons · 10+ MVPs shipped.',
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
      'Jupyter',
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
      'PyQt',
      'Tkinter',
    ],
  },
  {
    id: 'databases',
    label: 'Databases',
    title: 'Data & Cloud',
    summary: 'Storage engines, cloud platforms, and deployment basics.',
    items: [
      'PostgreSQL',
      'MySQL',
      'SQLite',
      'Oracle',
      'Google Cloud',
      'Firebase',
    ],
  },
  {
    id: 'tools',
    label: 'Tools',
    title: 'Tools & Game Dev',
    summary: 'Day-to-day engineering tools, design, and interactive Python engines.',
    items: [
      'Git',
      'Docker',
      'Postman',
      'Figma',
      'VS Code',
      'Pygame',
      'Panda3D',
    ],
  },
];

export const README_STAT_CARDS: StatCardAsset[] = [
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
    subtitle: 'Served via the working Cloudflare Worker mirror',
    imageUrl:
      'https://github-readme-activity-graph.ashutosh-dwivedi0710.workers.dev/graph?username=Rishh2005&bg_color=0D1117&color=8B949E&line=26A641&point=39D353&area=true&area_color=0E4429&hide_border=false&border_color=21262D&radius=8&line_curve=natural&custom_title=Contribution%20Activity',
    href: 'https://github.com/Rishh2005',
  },
];
