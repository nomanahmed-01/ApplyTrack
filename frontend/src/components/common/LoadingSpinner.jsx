import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ label = 'Loading...', fullScreen = false }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-2.5 ${
        fullScreen ? 'min-h-screen' : 'py-12'
      }`}
    >
      <Loader2 className="h-6 w-6 animate-spin text-brand-600 dark:text-brand-400" />
      {label && <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>}
    </div>
  );
}
