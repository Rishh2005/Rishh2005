export interface KnowledgeDoc {
  id: string;
  title: string;
  category: string;
  keywords: string[];
  content: string;
  url?: string;
}

export interface RetrievedDoc {
  doc: KnowledgeDoc;
  score: number;
}

export const KNOWLEDGE_BASE: KnowledgeDoc[] = [
  {
    id: 'profile',
    title: 'Profile & Overview',
    category: 'Identity',
    keywords: ['rishabh', 'jain', 'rishh2005', 'about', 'who', 'bio', 'location', 'delhi', 'role', 'contact', 'email', 'phone', 'hire', 'portfolio'],
    content:
      'Rishabh Jain (GitHub: @Rishh2005, LeetCode: @Rishabh1913) is an AI, ML & Full-Stack Engineer based in North East Delhi, India. He builds GenAI workflows, agentic systems, computer vision tools, and production-ready full-stack web applications. Public portfolio: https://rishh2005.vercel.app/. Public contact email: omgrishh@gmail.com. LinkedIn: https://www.linkedin.com/in/rishabh-jain2005/. GitHub: https://github.com/Rishh2005. HackerRank: https://www.hackerrank.com/profile/rishabhjain1175. Instagram: https://www.instagram.com/rishh.hehe/.',
    url: 'https://rishh2005.vercel.app/',
  },
  {
    id: 'exp-miraquill',
    title: 'Miraquill (Formerly Mirakee) Internship',
    category: 'Experience',
    keywords: ['miraquill', 'mirakee', 'raviga', 'content', 'reviewer', 'prompting', 'current', 'present', 'dec 2026', 'internship'],
    content:
      'AI Content Reviewer Intern at Miraquill (Formerly Mirakee) — Dec 2026 to Present (Remote). Reviewing AI-generated content and refining prompt workflows for quality and tone. Skills: AI Prompting, Artificial Intelligence.',
  },
  {
    id: 'exp-curelex',
    title: 'Curelex Healthtech Internship',
    category: 'Experience',
    keywords: ['curelex', 'healthtech', 'healthcare', 'docker', 'kubernetes', 'ml', 'machine learning', 'prayagraj', '75%', 'aug 2026', 'nov 2026', 'internship'],
    content:
      'AI & Machine Learning Intern at Curelex Healthtech — Aug 2026 to Nov 2026 (4 mos, Prayagraj, Uttar Pradesh, Remote). Developed AI and machine-learning workflows that reduced repetitive manual effort by 75%. Packaged backend services with Docker and Kubernetes for reliable, scalable deployments in a live application.',
  },
  {
    id: 'exp-flyrank',
    title: 'FlyRank AI Internship',
    category: 'Experience',
    keywords: ['flyrank', 'ai search', 'llm', 'retrieval', 'rag', 'prompt engineering', 'jul 2026', 'oct 2026', 'internship'],
    content:
      'Artificial Intelligence Intern at FlyRank AI — Jul 2026 to Oct 2026 (4 mos, Remote). Explored next-gen AI search ecosystems and built practical workflows connecting web architecture to LLMs while optimizing retrieval prompt structures.',
  },
  {
    id: 'exp-gssoc',
    title: 'GirlScript Summer of Code (GSSoC 2026)',
    category: 'Experience & Honors',
    keywords: ['gssoc', 'girlscript', 'rank 2', 'top 2', 'national', 'ai agent', 'open source', 'multi-agent', '5000', 'may 2026', 'oct 2026', 'contributor'],
    content:
      'Contributor at GirlScript Summer of Code (GSSoC 2026) — May 2026 to Oct 2026 (6 mos, Delhi, Remote). Secured Top 2 National Rank in the AI Agent Track among 5,000 participants for building stateful AI workflows. Contributed actively to open-source AI systems by designing, debugging, and refining multi-agent workflows and shipping clean pull requests.',
  },
  {
    id: 'exp-1m1b',
    title: '1M1B (1 Million for 1 Billion) Internship',
    category: 'Experience',
    keywords: ['1m1b', 'sustainability', 'green', 'climate', 'net zero', 'tableau', 'jul 2025', 'aug 2025', 'internship'],
    content:
      'AI & Sustainability Intern at 1M1B (1 Million for 1 Billion) — Jul 2025 to Aug 2025 (2 mos, Remote). Worked on a real-world environmental problem-solving project using Tableau and data visualization while exploring green technology and Net Zero initiatives.',
  },
  {
    id: 'exp-booststar',
    title: 'BOOST STAR Experts Internship',
    category: 'Experience',
    keywords: ['boost star', 'booststar', 'web developer', 'client', 'rest api', 'chhattisgarh', 'jun 2025', 'jul 2025', 'internship'],
    content:
      'Web Developer Intern at BOOST STAR Experts — Jun 2025 to Jul 2025 (2 mos, Chhattisgarh, Remote). Built and launched responsive client web projects focused on user requirements, modern UI animations, and REST API integrations.',
  },
  {
    id: 'education',
    title: 'Education & Coursework',
    category: 'Education',
    keywords: ['education', 'university', 'college', 'tmu', 'teerthanker', 'mahaveer', 'btech', 'degree', 'cgpa', '7.8', 'coursework', '2023', '2027', 'study', 'moradabad'],
    content:
      'Teerthanker Mahaveer University, Moradabad, Uttar Pradesh — Bachelor of Technology in Computer Science (Artificial Intelligence, Machine Learning & Deep Learning), 2023 to 2027 (Expected). CGPA: 7.8 / 10. Core coursework: Data Structures & Algorithms, Machine Learning, Deep Learning, Database Management Systems, Big Data, Computer Networks.',
  },
  {
    id: 'honors-certs',
    title: 'Honors, Hackathons & Certifications',
    category: 'Credentials',
    keywords: ['honors', 'awards', 'hackathons', '40+', 'sih', 'smart india', 'ey techathon', 'algorand', 'blockchain', 'code with bugs', 'certifications', 'ibm', 'cisco', 'microsoft', 'google', 'leetcode', '86'],
    content:
      'Honors & Leadership: Top 2 National Rank in GSSoC 2026 AI Agent Track (5,000 participants). Participated in 40+ national hackathons as Team Lead of "Code With Bugs". Finalist in Internal Smart India Hackathon (SIH) & EY Techathon. Global Semi-Finalist in Algorand Blockchain Competition. Certifications: Generative AI (Microsoft & LinkedIn Career Essentials; Google Gen AI Academy), Neural Networks & Machine Learning (IBM), Python Essentials 1 & 2 (Cisco). LeetCode (@Rishabh1913): 86 problems solved (54 Easy, 22 Medium, 10 Hard). GitHub (@Rishh2005): 43 public repositories.',
  },
  {
    id: 'skills',
    title: 'Technical Skills & Toolkit',
    category: 'Skills',
    keywords: ['skills', 'stack', 'tech', 'languages', 'python', 'c++', 'java', 'javascript', 'typescript', 'sql', 'pytorch', 'tensorflow', 'langchain', 'langgraph', 'opencv', 'mediapipe', 'react', 'nextjs', 'nodejs', 'express', 'flask', 'django', 'tailwind', 'mongodb', 'postgresql', 'sqlite', 'docker', 'kubernetes', 'tableau', 'figma', 'git'],
    content:
      'Languages: Python, C++, C, Java, JavaScript, TypeScript, HTML, CSS, SQL. AI & ML: TensorFlow, PyTorch, Scikit-learn, LangChain, LangGraph, OpenCV, MediaPipe, Pandas, NumPy, LLM Fine-Tuning, Prompt Engineering, Agentic Workflows. Web & Backend: Next.js, React.js, Node.js, Express.js, Flask, REST APIs, Tailwind CSS. Data & DevOps: MongoDB, PostgreSQL, SQLite, Git, GitHub, Docker, Kubernetes, Postman, Tableau, Figma, DSA & OOP.',
  },
  {
    id: 'projects-featured',
    title: 'Featured GitHub Projects',
    category: 'Projects',
    keywords: ['projects', 'featured', 'candidate screener', 'compostiq', 'medicard', 'eco track', 'github', 'repos', 'work', 'built'],
    content:
      'Featured Projects: 01) Candidate Screener (Automated Hiring — Python, Flask, ML, Docker): https://github.com/Rishh2005/Candidate-Screener and https://candidate-screener.streamlit.app/. 02) CompostIQ (AI Waste Analytics — Python, LLM, Tableau): https://github.com/Rishh2005/CompostIQ. 03) MediCard (Healthcare AI & HL7 FHIR Identity — React.js, Python, Maps API): https://github.com/Rishh2005/Medicard and https://medixcard.netlify.app. 04) Eco Track (Industrial Safety — React.js, Flask, SQLite): https://github.com/Rishh2005/Eco-Track.',
    url: 'https://github.com/Rishh2005',
  },
  {
    id: 'projects-live',
    title: 'Live Deployed Web Applications',
    category: 'Projects',
    keywords: ['live', 'deployed', 'apps', 'healthconnect', 'gracias', 'living', 'veera', 'fragrances', 'paryati', 'pixel dash', 'paper throw', 'kidrove', 'flower for you', 'vercel', 'netlify', 'lovable', 'demo'],
    content:
      '10 Live Working Projects: HealthConnect (healthcare management, https://healthconnect-3.vercel.app), Candidate Screener (automated hiring, https://candidate-screener.streamlit.app/), MediCard (cross-border FHIR health identity, https://medixcard.netlify.app), Veera Fragrances (e-commerce storefront, https://veera-xi.vercel.app), Paryati (Indian cultural travel, https://paryati.lovable.app), Pixel Dash (retro platformer game, https://make-playable-worlds.lovable.app), Paper Throw (arcade web game, https://corporate-trash.netlify.app/), KidRove (AI & robotics workshop platform, https://internship-task-eight-orpin.vercel.app/), Flower For You (interactive generative botanical canvas, https://flower-wand-garden-main.vercel.app/), Gracias Living (living management OS, https://gracias-living-management-system.vercel.app).',
    url: 'https://rishh2005.vercel.app/#live-reel',
  },
  {
    id: 'services-orders',
    title: 'Commission Orders, Support & Refund Policy',
    category: 'Policy',
    keywords: ['order', 'refund', 'cancel', 'ticket', 'support', 'freelance', 'commission', 'booking', 'status', 'policy', 'ord-'],
    content:
      'Visitors can create collaboration inquiries or support tickets directly through this assistant. Order status lookups for specific client orders and refund requests are strictly protected: refund requests always require authorized permission and explicit human approval before execution. Standard refund policy: deposits for unstarted scopes are eligible for review within 7 days of booking; active milestone work requires manual support sign-off.',
  },
];

const STOP_WORDS = new Set([
  'the', 'is', 'at', 'which', 'on', 'a', 'an', 'and', 'or', 'of', 'to', 'in',
  'for', 'with', 'about', 'me', 'tell', 'what', 'how', 'does', 'did', 'can',
  'you', 'your', 'his', 'him', 'are', 'was', 'were', 'has', 'have', 'this',
  'that', 'from', 'by', 'it', 'be', 'do', 'any', 'all', 'please', 'give',
  'hi', 'hey', 'hello', 'yo', 'namaste', 'greetings',
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+.#\s-]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length >= 2 && !STOP_WORDS.has(token));
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesToken(text: string, token: string): boolean {
  if (token.length <= 3) {
    return new RegExp(`(?:^|[^a-z0-9])${escapeRegExp(token)}(?:[^a-z0-9]|$)`, 'i').test(text);
  }
  return text.includes(token);
}

export function retrieveContext(query: string, topK = 4): RetrievedDoc[] {
  const lowerQuery = query.toLowerCase();
  const tokens = tokenize(query);
  if (tokens.length === 0) {
    return [{ doc: KNOWLEDGE_BASE[0], score: 1 }];
  }

  const wantsAllInternships =
    /\b(internship|internships|experience|work history|roles|companies)\b/.test(lowerQuery) &&
    /\b(all|every|6|six|list|summarize|summary|overview|show|what are)\b/.test(lowerQuery);

  const scored: RetrievedDoc[] = KNOWLEDGE_BASE.map((doc) => {
    const titleLower = doc.title.toLowerCase();
    const contentLower = doc.content.toLowerCase();
    let score = 0;

    for (const kw of doc.keywords) {
      if (lowerQuery.includes(kw)) {
        score += kw.includes(' ') ? 4.5 : 3;
      }
    }

    for (const token of tokens) {
      if (matchesToken(titleLower, token)) score += 2.2;
      if (doc.keywords.some((kw) => matchesToken(kw, token))) score += 1.8;
      if (matchesToken(contentLower, token)) score += 1;
    }

    if (wantsAllInternships && doc.id.startsWith('exp-')) {
      score += 6;
    }

    return { doc, score };
  });

  const effectiveLimit = wantsAllInternships ? Math.max(topK, 6) : topK;

  return scored
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, effectiveLimit);
}
