import 'dotenv/config';
import express, { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL_ID = 'gemini-4-hydrogen';

function createGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured on the server. Please add a valid key in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function callWithRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: number }).status)
          : 0;
      const isTransient = status === 429 || status === 503 || status === 500;
      if (!isTransient || attempt === maxRetries) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * Math.pow(2, attempt)));
    }
  }
  throw lastError;
}

function formatError(err: unknown): { status: number; message: string } {
  const rawMessage = err instanceof Error ? err.message : 'Unexpected server error.';
  const status =
    typeof err === 'object' && err !== null && 'status' in err
      ? Number((err as { status?: number }).status)
      : 500;

  if (rawMessage.includes('GEMINI_API_KEY')) {
    return { status: 503, message: rawMessage };
  }
  if (status === 400 || rawMessage.includes('API_KEY_INVALID')) {
    return {
      status: 400,
      message: 'Gemini API key appears invalid. Please verify your key in Settings > Secrets.',
    };
  }
  if (status === 403 || rawMessage.includes('PERMISSION_DENIED')) {
    return {
      status: 403,
      message: 'Gemini API permission denied. Please check your key in Settings > Secrets.',
    };
  }
  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Gemini API rate limit reached. Please wait a moment and try again.',
    };
  }
  return { status: status >= 400 && status < 600 ? status : 500, message: rawMessage };
}

interface SkillInput {
  name: string;
  level: string;
  category: string;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const key = process.env.GEMINI_API_KEY?.trim();
    res.json({
      ok: true,
      aiConfigured: Boolean(key && key !== 'MY_GEMINI_API_KEY'),
    });
  });

  app.post('/api/ai/skill-gap', async (req: Request, res: Response) => {
    try {
      const { skills, targetRole, jobDescription } = req.body as {
        skills?: SkillInput[];
        targetRole?: string;
        jobDescription?: string;
      };

      if (!targetRole?.trim() && !jobDescription?.trim()) {
        res.status(400).json({ error: 'Provide a target role or job description to analyze.' });
        return;
      }

      const ai = createGeminiClient();
      const skillSummary =
        Array.isArray(skills) && skills.length > 0
          ? skills.map((s) => `- ${s.name} (${s.level}, ${s.category})`).join('\n')
          : 'No current skills listed.';

      const prompt = `Analyze candidate skill fit against the target role and job description.

Candidate Skills:
${skillSummary}

Target Role: ${targetRole?.trim() || 'Not specified'}

Job Description:
${jobDescription?.trim() || 'No detailed description provided; evaluate against industry expectations for the target role.'}

Evaluate carefully and return:
1. matchScore (integer 0-100 reflecting true coverage and proficiency depth)
2. summary (2 concise executive sentences explaining alignment)
3. matchedSkills (list of candidate skills that directly satisfy the role)
4. missingSkills (list of important missing or under-leveled skills with priority High/Medium/Low and a concise 1-sentence reason)
5. recommendations (3 concrete, actionable steps to close the highest-impact gaps)`;

      const response = await callWithRetry(() =>
        ai.models.generateContent({
          model: MODEL_ID,
          contents: prompt,
          config: {
            systemInstruction:
              'You are a Principal Engineering & Executive Talent Strategist. Be rigorous, calibrated, and practical. Never inflate match scores.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                matchScore: { type: Type.INTEGER },
                summary: { type: Type.STRING },
                matchedSkills: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                missingSkills: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      priority: { type: Type.STRING },
                      reason: { type: Type.STRING },
                    },
                    required: ['name', 'priority', 'reason'],
                  },
                },
                recommendations: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: [
                'matchScore',
                'summary',
                'matchedSkills',
                'missingSkills',
                'recommendations',
              ],
            },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err: unknown) {
      const { status, message } = formatError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/ai/resume-cover-letter', async (req: Request, res: Response) => {
    try {
      const { bio, experience, targetRole, companyName, jobDescription, tone } = req.body as {
        bio?: string;
        experience?: string;
        targetRole?: string;
        companyName?: string;
        jobDescription?: string;
        tone?: string;
      };

      if (!experience?.trim() || !jobDescription?.trim()) {
        res
          .status(400)
          .json({ error: 'Past experience and target job description are required.' });
        return;
      }

      const ai = createGeminiClient();
      const prompt = `Tailor executive career materials for the following candidate and target role.

Candidate Bio:
${bio?.trim() || 'Experienced professional seeking high-impact leadership/IC role.'}

Past Experience & Achievements:
${experience.trim()}

Target Role: ${targetRole?.trim() || 'Target Role'}
Target Company: ${companyName?.trim() || 'Target Organization'}
Desired Tone: ${tone?.trim() || 'Executive & Metrics-Driven'}

Target Job Description:
${jobDescription.trim()}

Produce:
1. professionalSummary: A crisp 2-3 sentence ATS-optimized executive summary tailored to this role.
2. resumeBullets: 5-6 high-impact, ATS-friendly resume bullet points starting with strong action verbs and preserving or structuring realistic measurable outcomes from the candidate's experience.
3. coverLetterParagraphs: Exactly 3 well-crafted cover letter paragraphs (1: compelling hook & role alignment, 2: concrete proof of impact & domain relevance, 3: forward-looking close & call to action). Do not include placeholder brackets unless strictly necessary for signature.
4. atsKeywords: 6-10 high-signal ATS keywords extracted from the job description and woven into the materials.`;

      const response = await callWithRetry(() =>
        ai.models.generateContent({
          model: MODEL_ID,
          contents: prompt,
          config: {
            systemInstruction:
              'You are an Executive Career Advisor and ATS Optimization Specialist. Write crisp, high-signal, authentic prose with zero clichés or buzzword filler.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                professionalSummary: { type: Type.STRING },
                resumeBullets: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                coverLetterParagraphs: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                atsKeywords: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: [
                'professionalSummary',
                'resumeBullets',
                'coverLetterParagraphs',
                'atsKeywords',
              ],
            },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err: unknown) {
      const { status, message } = formatError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/ai/interview-feedback', async (req: Request, res: Response) => {
    try {
      const { question, draftAnswer, category } = req.body as {
        question?: string;
        draftAnswer?: string;
        category?: string;
      };

      if (!question?.trim() || !draftAnswer?.trim()) {
        res.status(400).json({ error: 'Provide both the question and your draft STAR response.' });
        return;
      }

      const ai = createGeminiClient();
      const prompt = `Evaluate this candidate's behavioral interview response using the STAR method.

Category: ${category || 'Behavioral'}
Question: ${question.trim()}
Candidate Draft Answer:
${draftAnswer.trim()}

Score each STAR pillar from 1 to 5 (integer), list 2-3 specific strengths, list 2-3 concrete improvements, and provide a tightened, executive-ready polishedAnswer following Situation, Task, Action, Result.`;

      const response = await callWithRetry(() =>
        ai.models.generateContent({
          model: MODEL_ID,
          contents: prompt,
          config: {
            systemInstruction:
              'You are a Principal Hiring Committee Bar Raiser. Evaluate behavioral answers objectively for clarity, ownership ("I" vs "we"), measurable results, and executive presence.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                starScores: {
                  type: Type.OBJECT,
                  properties: {
                    situation: { type: Type.INTEGER },
                    task: { type: Type.INTEGER },
                    action: { type: Type.INTEGER },
                    result: { type: Type.INTEGER },
                  },
                  required: ['situation', 'task', 'action', 'result'],
                },
                strengths: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                improvements: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                polishedAnswer: { type: Type.STRING },
              },
              required: ['starScores', 'strengths', 'improvements', 'polishedAnswer'],
            },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err: unknown) {
      const { status, message } = formatError(err);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Career OS server running on http://localhost:${PORT}`);
  });
}

startServer();
