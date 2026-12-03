export type NavTab =
  | 'dashboard'
  | 'jobs'
  | 'skills'
  | 'resume'
  | 'network'
  | 'interview';

export type JobStatus = 'Wishlist' | 'Applied' | 'Interviewing' | 'Offer' | 'Rejected';
export type Priority = 'High' | 'Medium' | 'Low';

export interface JobApplication {
  id: string;
  title: string;
  company: string;
  location: string;
  salaryRange: string;
  status: JobStatus;
  priority: Priority;
  dateApplied: string;
  interviewDate?: string;
  url?: string;
  notes: string;
}

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
export type SkillCategory =
  | 'Frontend'
  | 'Backend & Systems'
  | 'Architecture'
  | 'Leadership'
  | 'Product & AI';

export interface Skill {
  id: string;
  name: string;
  level: SkillLevel;
  category: SkillCategory;
  years?: number;
}

export interface MissingSkillItem {
  name: string;
  priority: string;
  reason: string;
}

export interface SkillGapResult {
  matchScore: number;
  summary: string;
  matchedSkills: string[];
  missingSkills: MissingSkillItem[];
  recommendations: string[];
  analyzedAt: string;
  source: 'gemini' | 'local';
}

export type ConnectionType = 'Referral' | 'Recruiter' | 'Peer' | 'Mentor';

export interface Contact {
  id: string;
  name: string;
  role: string;
  company: string;
  connectionType: ConnectionType;
  lastContacted: string;
  followUpDate: string;
  email?: string;
  linkedin?: string;
  notes: string;
}

export type StarCategory =
  | 'Leadership'
  | 'Conflict & Alignment'
  | 'Technical Architecture'
  | 'Execution & Ambiguity'
  | 'Failure & Growth';

export interface StarAnswer {
  situation: string;
  task: string;
  action: string;
  result: string;
}

export interface StarFeedback {
  starScores: {
    situation: number;
    task: number;
    action: number;
    result: number;
  };
  strengths: string[];
  improvements: string[];
  polishedAnswer: string;
}

export interface InterviewQuestion {
  id: string;
  question: string;
  category: StarCategory;
  difficulty: 'Senior' | 'Staff' | 'Executive';
  sampleAnswer: StarAnswer;
  userDraft: string;
  practiced: boolean;
  lastFeedback?: StarFeedback;
}

export interface ResumeDraft {
  bio: string;
  experience: string;
  targetRole: string;
  companyName: string;
  jobDescription: string;
  tone: string;
}

export interface ResumeGeneratedOutput {
  professionalSummary: string;
  resumeBullets: string[];
  coverLetterParagraphs: string[];
  atsKeywords: string[];
  generatedAt: string;
}

export interface UserProfile {
  name: string;
  headline: string;
  avatarUrl: string;
}
