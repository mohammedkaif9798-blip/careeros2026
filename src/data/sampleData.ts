import {
  Contact,
  InterviewQuestion,
  JobApplication,
  ResumeDraft,
  Skill,
  UserProfile,
} from '../types';

export const SAMPLE_PROFILE: UserProfile = {
  name: 'Alex Mercer',
  headline: 'Staff Software Engineer',
  avatarUrl: '/src/assets/images/avatar_executive_user_1796282043319.jpg',
};

// 3 realistic job applications pre-populated on first load
export const SAMPLE_JOBS: JobApplication[] = [
  {
    id: 'job-linear-staff',
    title: 'Staff Product Engineer',
    company: 'Linear',
    location: 'Remote (US)',
    salaryRange: '$225,000 – $260,000',
    status: 'Interviewing',
    priority: 'High',
    dateApplied: '2026-11-18',
    interviewDate: '2026-12-04',
    url: 'https://linear.app/careers',
    notes:
      'Passed initial technical screen with engineering lead. Next up: 60-min system architecture deep dive focusing on local-first sync engines, optimistic mutations, and high-frame-rate list virtualization. Prepare metrics from our state sync rewrite (-42% latency).',
  },
  {
    id: 'job-stripe-principal',
    title: 'Principal Frontend Architect',
    company: 'Stripe',
    location: 'San Francisco, CA (Hybrid)',
    salaryRange: '$250,000 – $295,000',
    status: 'Applied',
    priority: 'High',
    dateApplied: '2026-11-26',
    url: 'https://stripe.com/jobs',
    notes:
      'Referred internally by Sarah Chen (Engineering Director). Focused on Checkout & Dashboard platform design system, micro-frontend isolation, and sub-second TTI budgets across global payment surfaces.',
  },
  {
    id: 'job-figma-vpe',
    title: 'Engineering Manager, Design Systems',
    company: 'Figma',
    location: 'San Francisco, CA',
    salaryRange: '$235,000 – $275,000',
    status: 'Wishlist',
    priority: 'Medium',
    dateApplied: '2026-11-30',
    url: 'https://figma.com/careers',
    notes:
      'Strong overlap with component architecture and developer tooling background. Need to reach out to Elena Rostova for an informal coffee chat on team roadmap before submitting tailored application.',
  },
];

// 4 core skills pre-populated on first load
export const SAMPLE_SKILLS: Skill[] = [
  {
    id: 'skill-ts-react',
    name: 'TypeScript & React Architecture',
    level: 'Expert',
    category: 'Frontend',
    years: 8,
  },
  {
    id: 'skill-dist-systems',
    name: 'Distributed Systems Design',
    level: 'Advanced',
    category: 'Architecture',
    years: 6,
  },
  {
    id: 'skill-eng-leadership',
    name: 'Engineering Leadership & Strategy',
    level: 'Advanced',
    category: 'Leadership',
    years: 5,
  },
  {
    id: 'skill-graphql',
    name: 'GraphQL & API Federation',
    level: 'Intermediate',
    category: 'Backend & Systems',
    years: 4,
  },
];

// 5 networking contacts pre-populated on first load
export const SAMPLE_CONTACTS: Contact[] = [
  {
    id: 'contact-sarah',
    name: 'Sarah Chen',
    role: 'Engineering Director',
    company: 'Stripe',
    connectionType: 'Referral',
    lastContacted: '2026-11-25',
    followUpDate: '2026-12-03',
    email: 'sarah.chen@example.com',
    linkedin: 'linkedin.com/in/sarahchen',
    notes:
      'Submitted internal referral for Principal Frontend Architect. Follow up this week with updated architecture case study link.',
  },
  {
    id: 'contact-marcus',
    name: 'Marcus Vance',
    role: 'Executive Technical Recruiter',
    company: 'Linear',
    connectionType: 'Recruiter',
    lastContacted: '2026-11-29',
    followUpDate: '2026-12-03',
    email: 'marcus@example.com',
    linkedin: 'linkedin.com/in/marcusvance',
    notes:
      'Coordinating Dec 4 architecture panel. Confirm interviewer lineup and share availability for final executive round.',
  },
  {
    id: 'contact-elena',
    name: 'Elena Rostova',
    role: 'Principal Product Designer',
    company: 'Figma',
    connectionType: 'Peer',
    lastContacted: '2026-11-12',
    followUpDate: '2026-12-01',
    email: 'elena.r@example.com',
    linkedin: 'linkedin.com/in/elenarostova',
    notes:
      'Met at Config speaker dinner. Ask for 15-min perspective on Design Systems engineering culture before applying.',
  },
  {
    id: 'contact-david',
    name: 'David Kim',
    role: 'VP of Engineering',
    company: 'Vercel',
    connectionType: 'Mentor',
    lastContacted: '2026-11-20',
    followUpDate: '2026-12-10',
    email: 'david.kim@example.com',
    linkedin: 'linkedin.com/in/davidkim',
    notes:
      'Quarterly career check-in scheduled. Discuss Staff IC vs. Engineering Manager compensation bands and scope.',
  },
  {
    id: 'contact-priya',
    name: 'Priya Nair',
    role: 'Staff Product Manager',
    company: 'Notion',
    connectionType: 'Peer',
    lastContacted: '2026-11-28',
    followUpDate: '2026-12-14',
    email: 'priya.nair@example.com',
    linkedin: 'linkedin.com/in/priyanair',
    notes:
      'Collaborated on developer docs summit. Great sounding board for AI product workflows and local-first sync tradeoffs.',
  },
];

export const SAMPLE_QUESTIONS: InterviewQuestion[] = [
  {
    id: 'q-1',
    question:
      'Tell me about a time you drove a high-stakes architectural migration across multiple teams without halting product velocity.',
    category: 'Technical Architecture',
    difficulty: 'Staff',
    practiced: true,
    userDraft:
      'At my previous company, our monolithic dashboard bundle exceeded 2.8MB and caused 4-second load times across enterprise accounts. I designed an incremental strangler-fig module federation architecture, aligned 4 product squads around shared performance budgets, and delivered a 61% LCP reduction over two quarters with zero release freezes.',
    sampleAnswer: {
      situation:
        'Our core B2B analytics platform had grown into a tightly coupled frontend monolith with 14-minute CI builds and 3.9s p95 Largest Contentful Paint, hurting enterprise renewal NPS.',
      task:
        'Lead the migration to an incremental vertical-slice architecture while keeping 4 product squads shipping weekly customer commitments.',
      action:
        'I authored an RFC proposing a shared design-system boundary and route-level code splitting, built a codemod toolkit to automate 70% of import rewrites, and ran weekly migration office hours with telemetry dashboards tracking bundle regressions.',
      result:
        'Reduced p95 LCP by 58% (to 1.6s), cut CI build times from 14 minutes to 3.5 minutes, and zero feature deadlines were slipped across the 16-week rollout.',
    },
  },
  {
    id: 'q-2',
    question:
      'Describe a situation where you strongly disagreed with a senior stakeholder or executive on product direction. How did you resolve it?',
    category: 'Conflict & Alignment',
    difficulty: 'Executive',
    practiced: false,
    userDraft: '',
    sampleAnswer: {
      situation:
        'During Q3 planning, our VP of Product pushed to ship a custom real-time collaboration engine in 6 weeks ahead of an enterprise keynote, despite critical reliability debt in our underlying permissions model.',
      task:
        'Protect platform integrity and customer trust while ensuring leadership still had a compelling keynote launch.',
      action:
        'Instead of saying no outright, I ran a 48-hour technical spike mapping failure modes and proposed a phased scope: shipping live presence + comment threads on top of hardened permissions for the keynote, while deferring multi-cursor editing to Q4.',
      result:
        'Leadership adopted the phased proposal. The keynote demo ran cleanly with 99.98% uptime, and the deferred editing engine launched 8 weeks later with zero permission incidents.',
    },
  },
  {
    id: 'q-3',
    question:
      'Tell me about a major technical failure or outage you owned. What changed afterward?',
    category: 'Failure & Growth',
    difficulty: 'Senior',
    practiced: false,
    userDraft: '',
    sampleAnswer: {
      situation:
        'A caching invalidation change I approved caused stale billing state to surface for 12% of active accounts for 22 minutes during peak traffic.',
      task:
        'Restore accurate billing views immediately, communicate transparently with affected customers, and eliminate the class of failure.',
      action:
        'Rolled back the deployment within 6 minutes, led a blameless postmortem the next morning, and implemented automated synthetic canary checks for cache-key version mismatches plus mandatory shadow reads.',
      result:
        'Zero billing cache regressions occurred over the following 18 months, and our canary check framework became standard across all tier-1 services.',
    },
  },
  {
    id: 'q-4',
    question:
      'Give an example of how you mentored or leveled up an underperforming or mid-level engineer into a high-leverage contributor.',
    category: 'Leadership',
    difficulty: 'Staff',
    practiced: false,
    userDraft: '',
    sampleAnswer: {
      situation:
        'A mid-level engineer on my squad struggled with ambiguous project scopes, often over-engineering early prototypes and missing sprint demos.',
      task:
        'Build their product-engineering judgment and help them independently drive a Q2 customer-facing feature.',
      action:
        'Introduced lightweight 1-page design briefs before coding, paired on breaking milestones into 2-day vertical slices, and coached them to lead stakeholder demos.',
      result:
        'They delivered the new webhook inspector ahead of schedule, raised team adoption to 64% of enterprise orgs, and earned promotion to Senior Engineer two cycles later.',
    },
  },
  {
    id: 'q-5',
    question:
      'Tell me about a time you had to make a critical engineering decision with incomplete data and tight deadlines.',
    category: 'Execution & Ambiguity',
    difficulty: 'Staff',
    practiced: false,
    userDraft: '',
    sampleAnswer: {
      situation:
        'A strategic prospect required SOC2-compliant audit log exports within 3 weeks to close a $480k annual contract, with unclear peak export volume requirements.',
      task:
        'Deliver a compliant, scalable export pipeline without risking database saturation for existing tenants.',
      action:
        'Chosen an asynchronous streaming job pattern writing signed NDJSON chunks to object storage rather than synchronous API pagination, instrumented strict rate caps, and built a reversible feature flag.',
      result:
        'Shipped in 16 days, unblocked the $480k deal, and handled a subsequent 10x burst in enterprise exports without touching primary database CPU.',
    },
  },
  {
    id: 'q-6',
    question:
      'How have you evaluated and introduced an AI or automation workflow into a production product responsibly?',
    category: 'Technical Architecture',
    difficulty: 'Staff',
    practiced: false,
    userDraft: '',
    sampleAnswer: {
      situation:
        'Support and account teams spent 12+ hours weekly manually triaging and summarizing customer bug reports.',
      task:
        'Design an AI-assisted triage pipeline that improved throughput without introducing hallucinated severity classifications.',
      action:
        'Implemented structured JSON schema extraction with strict confidence thresholds, human-in-the-loop verification buttons, and automated eval suites comparing model tags against 500 historical tickets.',
      result:
        'Cut triage time by 64% while maintaining 96% agreement with senior engineering leads on priority severity.',
    },
  },
];

export const SAMPLE_RESUME_DRAFT: ResumeDraft = {
  bio: 'Staff Product & Frontend Architect with 8+ years building high-throughput developer tools, collaborative web applications, and scalable design systems.',
  experience: `- Architected local-first state synchronization and optimistic UI layer for a B2B workspace serving 180k+ daily active users, cutting perceived interaction latency by 42%.
- Led cross-functional migration from frontend monolith to federated micro-frontends across 4 squads, improving p95 LCP from 3.9s to 1.6s and reducing CI build time by 75%.
- Designed and maintained a multi-theme React + TypeScript component system adopted by 35+ engineers, achieving 99.4% WCAG AA accessibility compliance.
- Mentored 6 engineers to Senior/Staff promotions through structured RFC reviews and architectural design clinics.`,
  targetRole: 'Staff Product Engineer',
  companyName: 'Linear',
  jobDescription: `We are looking for a Staff Product Engineer to build fast, keyboard-first collaborative software. You will own end-to-end architecture across React, TypeScript, local-first sync engines, and high-performance rendering pipelines. Ideal candidates care deeply about interaction craft, sub-50ms responsiveness, clean distributed state management, and mentoring peers across product engineering teams.`,
  tone: 'Executive & Metrics-Driven',
};
