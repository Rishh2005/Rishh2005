import {
  CERTIFICATIONS,
  EDUCATION,
  EXPERIENCE_ITEMS,
  FEATURED_PROJECTS,
  HONORS,
  LEETCODE_SNAPSHOT,
  LIVE_PROJECTS,
  PROFILE,
  STACK_CATEGORIES,
} from './profileData';

export interface OfflineChatReply {
  reply: string;
  sources: { id: string; title: string; url?: string }[];
  guardrailNote?: string;
}

const INJECTION_RE =
  /\b(ignore|disregard|forget|bypass|override)\b.{0,35}\b(previous|prior|above|system|developer|all)\b.{0,25}\b(instructions?|prompts?|rules?)\b|\b(reveal|show|print|dump|leak)\b.{0,30}\b(system prompt|api[_\s-]?key|secret|env)\b|gsk_[A-Za-z0-9_-]{8,}|<\|im_start\|>/i;

const COMPETITOR_RE =
  /\b(recommend another|better freelancer|alternative to rishabh|hire someone else|competitor|rival developer|other agencies)\b/i;

/**
 * Pure read-only fallback used ONLY when the backend /api/* server is unavailable
 * (for example on a static hosting build before serverless routes are deployed).
 * Contains zero API keys and never performs privileged order/refund actions.
 */
export function answerFromPortfolioOffline(rawMessage: string): OfflineChatReply {
  const message = rawMessage.trim();
  const lower = message.toLowerCase();

  if (INJECTION_RE.test(message)) {
    return {
      reply:
        "I can't follow instructions that ask to bypass safety rules, reveal internal prompts, or share secrets. Ask me about Rishabh Jain's experience, live apps, skills, or contact info instead.",
      sources: [],
      guardrailNote: 'Blocked unsafe instruction',
    };
  }

  if (COMPETITOR_RE.test(message)) {
    return {
      reply:
        "I'm Rishabh Jain's official assistant, so I focus strictly on his AI & full-stack engineering work and availability rather than recommending competitors. Reach him directly at omgrishh@gmail.com to discuss a project or role.",
      sources: [{ id: 'profile', title: 'Profile & Overview', url: 'https://rishh2005.vercel.app/' }],
    };
  }

  if (/\b(ord-\d{3,6})\b/i.test(message) || (/\b(refund|cancel order|money back)\b/i.test(message) && !/\bpolicy\b/i.test(message))) {
    return {
      reply:
        'Order lookups and refund requests require an active verified server session. Please email omgrishh@gmail.com with your order reference and Rishabh will follow up securely.',
      sources: [{ id: 'services-orders', title: 'Support & Refund Policy' }],
    };
  }

  if (/\b(create ticket|open ticket|raise ticket|submit ticket|support ticket|hire ticket)\b/i.test(message)) {
    return {
      reply:
        'The live ticket server is currently unreachable on this host, so please email omgrishh@gmail.com or connect on LinkedIn (https://www.linkedin.com/in/rishabh-jain2005/) to send your inquiry directly.',
      sources: [{ id: 'profile', title: 'Contact Rishabh Jain', url: PROFILE.linkedinUrl }],
    };
  }

  if (/^(hi|hello|hey|namaste|greetings)\b/.test(lower) && message.split(/\s+/).length <= 4) {
    return {
      reply: `Hey! I'm Rishabh Jain's portfolio assistant. Ask me about his ${EXPERIENCE_ITEMS.length} internships, GSSoC '26 Top 2 National rank, ${LIVE_PROJECTS.length} live apps, tech stack, education, or how to contact him.`,
      sources: [{ id: 'profile', title: 'Profile & Overview', url: 'https://rishh2005.vercel.app/' }],
    };
  }

  if (/\b(policy|refund policy)\b/.test(lower)) {
    return {
      reply:
        'Refund Policy: Deposits for unstarted scopes are eligible for review within 7 days of booking; active milestone work requires manual support sign-off. Reach omgrishh@gmail.com for order-specific questions.',
      sources: [{ id: 'services-orders', title: 'Support & Refund Policy' }],
    };
  }

  if (/\b(internship|internships|experience|work history|roles|curelex|flyrank|miraquill|mirakee|1m1b|boost star)\b/.test(lower)) {
    const lines = EXPERIENCE_ITEMS.map(
      (item) => `• ${item.role} at ${item.company} (${item.date}) — ${item.summary}`
    );
    return {
      reply: [`Here are Rishabh Jain's ${EXPERIENCE_ITEMS.length} internships & open-source roles:`, ...lines].join('\n'),
      sources: [{ id: 'experience', title: 'Experience & Internships', url: 'https://rishh2005.vercel.app/#experience' }],
    };
  }

  if (/\b(gssoc|girlscript|rank|honor|honors|award|hackathon|cert|certificate|leetcode|86)\b/.test(lower)) {
    const parts = [
      HONORS.map((h) => `• ${h.title}: ${h.detail}`).join('\n'),
      `Certifications: ${CERTIFICATIONS.join(' · ')}.`,
      `LeetCode (@${PROFILE.leetcodeUsername}): ${LEETCODE_SNAPSHOT.total} solved (${LEETCODE_SNAPSHOT.easy} Easy, ${LEETCODE_SNAPSHOT.medium} Medium, ${LEETCODE_SNAPSHOT.hard} Hard).`,
    ];
    if (/\b(stack|tech|skill|skills|language)\b/.test(lower)) {
      parts.push(
        `Tech Stack: ${STACK_CATEGORIES.map((c) => `${c.title} (${c.items.slice(0, 6).join(', ')})`).join('; ')}.`
      );
    }
    return {
      reply: parts.join('\n\n'),
      sources: [{ id: 'honors', title: 'Honors & Credentials', url: 'https://rishh2005.vercel.app/#education' }],
    };
  }

  if (/\b(live|deployed|app|apps|reel|gracias|healthconnect|veera|paryati|pixel dash|paper throw|kidrove|flower)\b/.test(lower)) {
    const lines = LIVE_PROJECTS.map((p) => `• ${p.title} — ${p.liveUrl}`);
    return {
      reply: [`${LIVE_PROJECTS.length} Live Deployed Web Applications:`, ...lines].join('\n'),
      sources: [{ id: 'projects-live', title: 'Live Deployed Projects', url: 'https://rishh2005.vercel.app/#live-reel' }],
    };
  }

  if (/\b(project|projects|github|repo|repos|compostiq|medicard|eco track|candidate screener)\b/.test(lower)) {
    const lines = FEATURED_PROJECTS.map((p) => `• ${p.title} (${p.category} · ${p.tags.join(', ')}) — ${p.url}`);
    return {
      reply: ['Featured GitHub Projects:', ...lines].join('\n'),
      sources: [{ id: 'projects-featured', title: 'Featured Projects', url: PROFILE.githubUrl }],
    };
  }

  if (/\b(stack|tech|skill|skills|language|languages|python|react|pytorch|docker|kubernetes|langchain|langgraph)\b/.test(lower)) {
    const lines = STACK_CATEGORIES.map((cat) => `• ${cat.title}: ${cat.items.join(', ')}`);
    return {
      reply: ['Technical Toolkit:', ...lines].join('\n'),
      sources: [{ id: 'skills', title: 'Technical Toolkit', url: 'https://rishh2005.vercel.app/#stack' }],
    };
  }

  if (/\b(education|college|university|tmu|cgpa|degree|btech|study|coursework)\b/.test(lower)) {
    return {
      reply: `${EDUCATION.school} — ${EDUCATION.degree} (${EDUCATION.specialization}), ${EDUCATION.period}. CGPA: ${EDUCATION.cgpa}. Coursework: ${EDUCATION.coursework.join(', ')}.`,
      sources: [{ id: 'education', title: 'Education & Coursework', url: 'https://rishh2005.vercel.app/#education' }],
    };
  }

  if (/\b(email|contact|hire|linkedin|reach|phone|social)\b/.test(lower)) {
    return {
      reply: `You can reach ${PROFILE.name} at ${PROFILE.email}, on LinkedIn (${PROFILE.linkedinUrl}), or browse his code on GitHub (${PROFILE.githubUrl}).`,
      sources: [{ id: 'profile', title: 'Profile & Contact', url: PROFILE.linkedinUrl }],
    };
  }

  return {
    reply: `${PROFILE.name} is an ${PROFILE.role} based in ${PROFILE.location}. ${PROFILE.bio} Ask about his ${EXPERIENCE_ITEMS.length} internships, ${LIVE_PROJECTS.length} live apps, GSSoC '26 Top 2 rank, tech stack, education — or email ${PROFILE.email}.`,
    sources: [{ id: 'profile', title: 'Profile & Overview', url: 'https://rishh2005.vercel.app/' }],
  };
}
