import { Link } from 'react-router-dom';
import { ArrowLeft, Construction } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';

/**
 * Clean placeholder screen for routes that will be implemented in later tasks.
 */
function PlaceholderPage({
  title,
  description,
  plannedTask = 'an upcoming task',
  isNotFound = false,
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-emerald-100 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
          <Construction className="h-6 w-6" />
        </div>

        <div className="mt-4">
          <StatusBadge variant={isNotFound ? 'red' : 'amber'}>
            {isNotFound ? '404 — Page Not Found' : `Planned for ${plannedTask}`}
          </StatusBadge>
        </div>

        <h1 className="mt-4 text-2xl sm:text-3xl font-bold text-slate-900">
          {title}
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
          {description}
        </p>

        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default PlaceholderPage;
