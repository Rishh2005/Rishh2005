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

export interface FocusItem {
  number: string;
  title: string;
  description: string;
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
  role: 'AI & Full-Stack Developer',
  location: 'Delhi, India',
  email: 'omgrishh@gmail.com',
  githubUrl: 'https://github.com/Rishh2005',
  bio: 'I build machine learning projects and full-stack web apps — mostly trying to turn messy models and ideas into things people can actually use.',
  funFact: 'Most of my best commits happen after midnight.',
  profileViewsBadgeUrl:
    'https://komarev.com/ghpvc/?username=Rishh2005&label=views&color=2E5A44&style=flat-square',
};

export const FOCUS_ITEMS: FocusItem[] = [
  {
    number: '01',
    title: 'Currently Focused On',
    description:
      'Deep learning, computer vision, natural language processing, and generative AI projects.',
  },
  {
    number: '02',
    title: 'Learning Right Now',
    description:
      'Stronger ML architectures, cloud deployment workflows, and practical system design.',
  },
  {
    number: '03',
    title: 'Open To',
    description:
      'Interesting AI builds, open-source contributions, and late-night hackathons.',
  },
  {
    number: '04',
    title: 'Working Style',
    description:
      'Night owl who prefers shipping clean, working code over hype.',
  },
];

export const QUICK_HIGHLIGHTS = [
  'Open to collaborate',
  'AI & ML builds',
  'Open source',
  'Hackathons',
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
    id: 'languages',
    label: 'Languages',
    title: 'Languages',
    summary: 'Systems, scripting, statistical computing, and web runtimes.',
    items: ['Python', 'JavaScript', 'Java', 'C++', 'C', 'R'],
  },
  {
    id: 'ai-ml',
    label: 'AI / ML',
    title: 'AI & ML',
    summary: 'Model training, classical learning, numerical analysis, and notebooks.',
    items: [
      'PyTorch',
      'TensorFlow',
      'scikit-learn',
      'NumPy',
      'Pandas',
      'Matplotlib',
      'Jupyter',
    ],
  },
  {
    id: 'web',
    label: 'Web & UI',
    title: 'Web & UI',
    summary: 'Web backends, markup, styling, and Python desktop toolkits.',
    items: ['Django', 'Flask', 'HTML5', 'CSS3', 'PyQt', 'Tkinter'],
  },
  {
    id: 'databases',
    label: 'Databases',
    title: 'Databases',
    summary: 'Relational storage engines for production apps and local builds.',
    items: ['PostgreSQL', 'MySQL', 'SQLite', 'Oracle'],
  },
  {
    id: 'cloud',
    label: 'Cloud & Tools',
    title: 'Cloud & Tools',
    summary: 'Deployment platforms, version control, editors, and design.',
    items: ['Google Cloud', 'Firebase', 'Git', 'VS Code', 'Figma'],
  },
  {
    id: 'game',
    label: 'Game Dev',
    title: 'Game Dev',
    summary: '2D and 3D interactive graphics engines in Python.',
    items: ['Pygame', 'Panda3D'],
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
