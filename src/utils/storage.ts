import {
  SAMPLE_CONTACTS,
  SAMPLE_JOBS,
  SAMPLE_PROFILE,
  SAMPLE_QUESTIONS,
  SAMPLE_RESUME_DRAFT,
  SAMPLE_SKILLS,
} from '../data/sampleData';
import {
  Contact,
  InterviewQuestion,
  JobApplication,
  ResumeDraft,
  ResumeGeneratedOutput,
  Skill,
  SkillGapResult,
  UserProfile,
} from '../types';

export const STORAGE_KEYS = {
  JOBS: 'career_os_jobs_v1',
  SKILLS: 'career_os_skills_v1',
  CONTACTS: 'career_os_contacts_v1',
  QUESTIONS: 'career_os_questions_v1',
  RESUME_DRAFT: 'career_os_resume_draft_v1',
  RESUME_OUTPUT: 'career_os_resume_output_v1',
  SKILL_GAP_JD: 'career_os_skill_gap_jd_v1',
  SKILL_GAP_RESULT: 'career_os_skill_gap_result_v1',
  PROFILE: 'career_os_profile_v1',
  THEME: 'career_os_theme',
} as const;

export function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors gracefully
  }
}

export function getInitialCareerState(): {
  jobs: JobApplication[];
  skills: Skill[];
  contacts: Contact[];
  questions: InterviewQuestion[];
  resumeDraft: ResumeDraft;
  resumeOutput: ResumeGeneratedOutput | null;
  skillGapJd: { targetRole: string; jobDescription: string };
  skillGapResult: SkillGapResult | null;
  profile: UserProfile;
} {
  return {
    jobs: loadStorage<JobApplication[]>(STORAGE_KEYS.JOBS, SAMPLE_JOBS),
    skills: loadStorage<Skill[]>(STORAGE_KEYS.SKILLS, SAMPLE_SKILLS),
    contacts: loadStorage<Contact[]>(STORAGE_KEYS.CONTACTS, SAMPLE_CONTACTS),
    questions: loadStorage<InterviewQuestion[]>(STORAGE_KEYS.QUESTIONS, SAMPLE_QUESTIONS),
    resumeDraft: loadStorage<ResumeDraft>(STORAGE_KEYS.RESUME_DRAFT, SAMPLE_RESUME_DRAFT),
    resumeOutput: loadStorage<ResumeGeneratedOutput | null>(STORAGE_KEYS.RESUME_OUTPUT, null),
    skillGapJd: loadStorage<{ targetRole: string; jobDescription: string }>(
      STORAGE_KEYS.SKILL_GAP_JD,
      {
        targetRole: 'Staff Product Engineer',
        jobDescription:
          'Seeking a Staff Product Engineer with deep expertise in TypeScript, React architecture, distributed systems design, GraphQL API federation, real-time sync engines, WebSockets, automated testing, and technical mentorship.',
      }
    ),
    skillGapResult: loadStorage<SkillGapResult | null>(STORAGE_KEYS.SKILL_GAP_RESULT, null),
    profile: loadStorage<UserProfile>(STORAGE_KEYS.PROFILE, SAMPLE_PROFILE),
  };
}

export function resetAllCareerData() {
  saveStorage(STORAGE_KEYS.JOBS, SAMPLE_JOBS);
  saveStorage(STORAGE_KEYS.SKILLS, SAMPLE_SKILLS);
  saveStorage(STORAGE_KEYS.CONTACTS, SAMPLE_CONTACTS);
  saveStorage(STORAGE_KEYS.QUESTIONS, SAMPLE_QUESTIONS);
  saveStorage(STORAGE_KEYS.RESUME_DRAFT, SAMPLE_RESUME_DRAFT);
  localStorage.removeItem(STORAGE_KEYS.RESUME_OUTPUT);
  localStorage.removeItem(STORAGE_KEYS.SKILL_GAP_RESULT);
  saveStorage(STORAGE_KEYS.PROFILE, SAMPLE_PROFILE);
}
