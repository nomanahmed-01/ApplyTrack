import { GoogleGenAI } from '@google/genai';
import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';

function getGeminiClient() {
  if (!env.geminiApiKey || env.geminiApiKey === 'your_gemini_api_key_here') {
    throw new ApiError(
      503,
      'Gemini AI is not configured. Set GEMINI_API_KEY in backend/.env to enable AI analysis.'
    );
  }
  return new GoogleGenAI({ apiKey: env.geminiApiKey });
}

function parseJsonResponse(text, fallbackMessage) {
  try {
    const cleaned = text.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
    return JSON.parse(cleaned);
  } catch {
    throw new ApiError(502, fallbackMessage);
  }
}

async function generateJson(prompt, temperature, parseErrorMessage) {
  const ai = getGeminiClient();
  const candidates = Array.from(
    new Set(
      [
        env.geminiModel,
        'gemini-3-flash-preview',
        'gemini-3.1-flash-lite',
        'gemini-flash-latest',
        'gemini-flash-lite-latest',
      ].filter(Boolean)
    )
  );

  let lastError = null;
  for (const model of candidates) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature,
        },
      });
      return parseJsonResponse(response.text || '', parseErrorMessage);
    } catch (err) {
      if (err instanceof ApiError) throw err;
      lastError = err;
      const msg = String(err?.message || '');
      const retryable = msg.includes('404') || msg.includes('503') || msg.includes('UNAVAILABLE');
      if (!retryable) break;
    }
  }

  const message = lastError?.message || 'Unknown error';
  const status = message.includes('503') || message.includes('UNAVAILABLE') ? 503 : 502;
  throw new ApiError(status, `Gemini AI request failed: ${message}`);
}

export async function analyzeResumeText(resumeText, targetRole = '') {
  const prompt = `Analyze the following resume text${targetRole ? ` for a target role of "${targetRole}"` : ''} and return ONLY valid JSON with these exact keys:
{
  "summary": "2-3 sentence professional summary of the candidate profile",
  "skills": ["list of technical and soft skills found in the resume"],
  "education": ["list of degrees, institutions, or certifications found"],
  "experience": ["concise bullet summaries of work/project experience"],
  "missingSkills": ["important skills missing or underrepresented for modern roles"],
  "suggestions": ["actionable suggestions to improve impact, ATS compatibility, and clarity"]
}

Resume text:
${resumeText.slice(0, 12000)}`;

  const parsed = await generateJson(prompt, 0.3, 'Failed to parse AI resume analysis.');
  return {
    summary: typeof parsed.summary === 'string' ? parsed.summary : '',
    skills: Array.isArray(parsed.skills) ? parsed.skills : [],
    education: Array.isArray(parsed.education) ? parsed.education : [],
    experience: Array.isArray(parsed.experience) ? parsed.experience : [],
    missingSkills: Array.isArray(parsed.missingSkills) ? parsed.missingSkills : [],
    suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
  };
}

export async function matchResumeToJob(resumeText, jobDescription) {
  const prompt = `Compare the candidate's resume against the job description and return ONLY valid JSON with these exact keys:
{
  "matchPercentage": 0,
  "summary": "2-3 sentence overall fit assessment",
  "matchingSkills": ["skills present in both the resume and job description"],
  "missingSkills": ["required or preferred skills from the job description missing in the resume"],
  "skillsToLearn": ["prioritized skills or tools the candidate should learn next"],
  "recommendations": ["specific resume tailoring and interview preparation tips"]
}

Rules:
- matchPercentage must be an integer from 0 to 100.

Resume:
${resumeText.slice(0, 8000)}

Job Description:
${jobDescription.slice(0, 8000)}`;

  const parsed = await generateJson(prompt, 0.2, 'Failed to parse AI job match response.');
  const rawScore = Number(parsed.matchPercentage);
  const matchPercentage = Number.isFinite(rawScore)
    ? Math.max(0, Math.min(100, Math.round(rawScore)))
    : 0;

  return {
    matchPercentage,
    summary: typeof parsed.summary === 'string' ? parsed.summary : '',
    matchingSkills: Array.isArray(parsed.matchingSkills) ? parsed.matchingSkills : [],
    missingSkills: Array.isArray(parsed.missingSkills) ? parsed.missingSkills : [],
    skillsToLearn: Array.isArray(parsed.skillsToLearn) ? parsed.skillsToLearn : [],
    recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations : [],
  };
}
