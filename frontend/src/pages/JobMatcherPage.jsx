import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Lightbulb,
  Loader2,
  Sparkles,
  Target,
} from 'lucide-react';
import { getErrorMessage } from '../api/client';
import { resumesApi } from '../api/resumesApi';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';

export default function JobMatcherPage() {
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [matchResult, setMatchResult] = useState(null);
  const [loadingResumes, setLoadingResumes] = useState(true);
  const [matching, setMatching] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    resumesApi
      .list()
      .then((data) => {
        const list = data.resumes || [];
        setResumes(list);
        if (list[0]) setSelectedResumeId(list[0]._id);
      })
      .catch((err) => setError(getErrorMessage(err, 'Failed to load resumes.')))
      .finally(() => setLoadingResumes(false));
  }, []);

  const handleMatch = async (e) => {
    e.preventDefault();
    setError('');
    if (!selectedResumeId) {
      setError('Please upload a resume in Resume Analyzer first.');
      return;
    }
    if (jobDescription.trim().length < 30) {
      setError('Please paste a complete job description (at least 30 characters).');
      return;
    }

    setMatching(true);
    try {
      const data = await resumesApi.match({
        resumeId: selectedResumeId,
        jobDescription,
      });
      setMatchResult(data.match);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to match job description.'));
    } finally {
      setMatching(false);
    }
  };

  const scoreColor =
    (matchResult?.matchPercentage || 0) >= 75
      ? 'text-emerald-600 dark:text-emerald-400'
      : (matchResult?.matchPercentage || 0) >= 50
        ? 'text-amber-600 dark:text-amber-400'
        : 'text-rose-600 dark:text-rose-400';

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Job Matcher"
        description="Compare any job description against your uploaded resume to calculate match score and skill gaps."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleMatch} className="card space-y-4 p-6">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Select Resume
            </label>
            {loadingResumes ? (
              <p className="text-xs text-slate-500">Loading your resumes...</p>
            ) : resumes.length === 0 ? (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300">
                No uploaded resume found.{' '}
                <Link to="/resume-analyzer" className="font-semibold underline">
                  Upload a PDF resume first
                </Link>
                .
              </div>
            ) : (
              <select
                value={selectedResumeId}
                onChange={(e) => setSelectedResumeId(e.target.value)}
                className="input-field"
              >
                {resumes.map((resume) => (
                  <option key={resume._id} value={resume._id}>
                    {resume.fileName}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-900 dark:text-white">
              Job Description
            </label>
            <textarea
              rows={11}
              value={jobDescription}
              onChange={(e) => {
                setJobDescription(e.target.value);
                setError('');
              }}
              placeholder="Paste the full job description, required skills, and qualifications here..."
              className="input-field"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300">
              {error}
            </div>
          )}

          <button type="submit" disabled={matching || resumes.length === 0} className="btn-primary w-full">
            {matching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            <span>{matching ? 'Analyzing match...' : 'Calculate Match & Skill Gaps'}</span>
          </button>
        </form>

        <div className="card p-6">
          <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-white">
            Match Report
          </h2>

          {!matchResult ? (
            <EmptyState
              icon={Target}
              title="Ready to compare"
              description="Select one of your resumes and paste a job description to see your match percentage, matching skills, missing skills, and tailored recommendations."
            />
          ) : (
            <div className="space-y-5">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Overall Match Score
                  </span>
                  <span className={`text-3xl font-bold ${scoreColor}`}>
                    {matchResult.matchPercentage}%
                  </span>
                </div>
                <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                  <div
                    className="h-full rounded-full bg-brand-600 transition-all duration-300"
                    style={{ width: `${matchResult.matchPercentage}%` }}
                  />
                </div>
                {matchResult.summary && (
                  <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
                    {matchResult.summary}
                  </p>
                )}
              </div>

              <div>
                <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  <span>Matching Skills</span>
                </h3>
                <div className="flex flex-wrap gap-2">
                  {(matchResult.matchingSkills || []).map((skill) => (
                    <span
                      key={skill}
                      className="badge bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                  <AlertCircle className="h-4 w-4 text-rose-500" />
                  <span>Missing Skills</span>
                </h3>
                <div className="flex flex-wrap gap-2">
                  {(matchResult.missingSkills || []).map((skill) => (
                    <span
                      key={skill}
                      className="badge bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                  <BookOpen className="h-4 w-4 text-brand-500" />
                  <span>Recommended Skills to Learn</span>
                </h3>
                <div className="flex flex-wrap gap-2">
                  {(matchResult.skillsToLearn || []).map((skill) => (
                    <span
                      key={skill}
                      className="badge bg-brand-50 text-brand-700 dark:bg-brand-950/70 dark:text-brand-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                  <Lightbulb className="h-4 w-4 text-amber-500" />
                  <span>Improvement Recommendations</span>
                </h3>
                <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                  {(matchResult.recommendations || []).map((item, idx) => (
                    <li
                      key={idx}
                      className="rounded-lg border border-slate-200 px-3.5 py-2.5 dark:border-slate-800"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
