import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Briefcase,
  CheckCircle2,
  FileSearch,
  FileText,
  FileUp,
  GraduationCap,
  Lightbulb,
  Loader2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { getErrorMessage } from '../api/client';
import { resumesApi } from '../api/resumesApi';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';
import PageHeader from '../components/common/PageHeader';
import { formatDate } from '../utils/formatters';

const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export default function ResumeAnalyzerPage() {
  const [resumes, setResumes] = useState([]);
  const [activeResume, setActiveResume] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loadingList, setLoadingList] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');

  const fetchResumes = useCallback(async () => {
    try {
      const data = await resumesApi.list();
      const list = data.resumes || [];
      setResumes(list);
      setActiveResume((prev) => prev || list[0] || null);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load saved resumes.'));
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    fetchResumes();
  }, [fetchResumes]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    setError('');
    if (!file) {
      setSelectedFile(null);
      return;
    }
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Only PDF files are supported.');
      setSelectedFile(null);
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setError('File size must be 5 MB or smaller.');
      setSelectedFile(null);
      return;
    }
    setSelectedFile(file);
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Please select a PDF resume first.');
      return;
    }

    setError('');
    setAnalyzing(true);
    try {
      const data = await resumesApi.analyze(selectedFile);
      const created = data.resume;
      setResumes((prev) => [created, ...prev]);
      setActiveResume(created);
      setSelectedFile(null);
    } catch (err) {
      setError(getErrorMessage(err, 'Resume analysis failed.'));
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this resume analysis?')) return;
    try {
      await resumesApi.remove(id);
      const nextList = resumes.filter((item) => item._id !== id);
      setResumes(nextList);
      if (activeResume?._id === id) {
        setActiveResume(nextList[0] || null);
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete resume.'));
    }
  };

  const analysis = activeResume?.analysis;

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Resume Analyzer"
        description="Upload your PDF resume to extract skills, education, experience, and AI improvement suggestions."
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-2">
          <form onSubmit={handleAnalyze} className="card space-y-4 p-6">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Upload Resume (PDF)
            </h2>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-9 text-center transition-colors hover:border-brand-400 dark:border-slate-700 dark:bg-slate-800/40 dark:hover:border-brand-500">
              <FileUp className="h-8 w-8 text-brand-600 dark:text-brand-400" />
              <span className="mt-3 text-sm font-medium text-slate-900 dark:text-slate-100">
                {selectedFile ? selectedFile.name : 'Choose a PDF file'}
              </span>
              <span className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                PDF only, max 5 MB
              </span>
              <input
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={handleFileChange}
              />
            </label>

            {error && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300">
                {error}
              </div>
            )}

            <button type="submit" disabled={analyzing} className="btn-primary w-full">
              {analyzing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              <span>{analyzing ? 'Analyzing with Gemini AI...' : 'Analyze Resume'}</span>
            </button>
          </form>

          <div className="card p-5">
            <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
              Analyzed Resumes
            </h3>
            {loadingList ? (
              <LoadingSpinner label="Loading resumes..." />
            ) : resumes.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No resumes uploaded yet.
              </p>
            ) : (
              <div className="space-y-2">
                {resumes.map((item) => {
                  const isActive = activeResume?._id === item._id;
                  return (
                    <div
                      key={item._id}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-sm transition-colors ${
                        isActive
                          ? 'border-brand-300 bg-brand-50/70 dark:border-brand-800 dark:bg-brand-950/50'
                          : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setActiveResume(item)}
                        className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                      >
                        <FileText className="h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400" />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-slate-900 dark:text-slate-100">
                            {item.fileName}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {formatDate(item.createdAt)}
                          </p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item._id)}
                        className="btn-ghost p-1.5 text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                        aria-label="Delete resume"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="card p-6 lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Analysis Insights
            </h2>
            {activeResume && (
              <span className="badge bg-brand-50 text-brand-700 dark:bg-brand-950/70 dark:text-brand-300">
                {activeResume.fileName}
              </span>
            )}
          </div>

          {!analysis ? (
            <EmptyState
              icon={FileSearch}
              title="No resume selected"
              description="Upload a PDF resume to extract your skills, education, experience, missing skills, and tailored improvement suggestions."
            />
          ) : (
            <div className="space-y-6">
              {analysis.summary && (
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Profile Summary
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    {analysis.summary}
                  </p>
                </div>
              )}

              <div>
                <h3 className="mb-2.5 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  <span>Detected Skills ({analysis.skills?.length || 0})</span>
                </h3>
                <div className="flex flex-wrap gap-2">
                  {(analysis.skills || []).map((skill) => (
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
                <h3 className="mb-2.5 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                  <span>Potentially Missing Skills ({analysis.missingSkills?.length || 0})</span>
                </h3>
                <div className="flex flex-wrap gap-2">
                  {(analysis.missingSkills || []).map((skill) => (
                    <span
                      key={skill}
                      className="badge bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                    <GraduationCap className="h-4 w-4 text-brand-500" />
                    <span>Education</span>
                  </h3>
                  <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                    {(analysis.education || []).map((item, idx) => (
                      <li key={idx} className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800/50">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                    <Briefcase className="h-4 w-4 text-brand-500" />
                    <span>Experience Highlights</span>
                  </h3>
                  <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                    {(analysis.experience || []).map((item, idx) => (
                      <li key={idx} className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800/50">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div>
                <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                  <Lightbulb className="h-4 w-4 text-brand-500" />
                  <span>Improvement Suggestions</span>
                </h3>
                <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                  {(analysis.suggestions || []).map((tip, idx) => (
                    <li
                      key={idx}
                      className="rounded-lg border border-slate-200 px-3.5 py-2.5 dark:border-slate-800"
                    >
                      {tip}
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
