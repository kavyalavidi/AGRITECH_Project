import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MessageSquareText,
  Search,
  Send,
  Sprout,
  User,
  X,
} from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import {
  answerExpertQueryRequest,
  getExpertQueriesRequest,
} from '../../services/expertQueryService';
import {
  EXPERT_QUERY_CATEGORIES,
  getQueryStatusMeta,
} from '../../utils/supportConstants';

const FILTER_TABS = [
  { key: 'all', label: 'All Queries' },
  { key: 'pending', label: 'Pending' },
  { key: 'answered', label: 'Answered' },
];

/**
 * Agricultural Expert workspace for viewing and answering farmer queries.
 */
function ExpertDashboardPage() {
  const { user } = useAuth();
  const [queries, setQueries] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, answered: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [draftAnswers, setDraftAnswers] = useState({});
  const [savingId, setSavingId] = useState(null);
  const [actionMsg, setActionMsg] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadQueries = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getExpertQueriesRequest({
        status: statusFilter,
        category: categoryFilter,
        search: debouncedSearch,
      });
      setQueries(data.queries || []);
      if (data.stats) setStats(data.stats);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load farmer queries.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    getExpertQueriesRequest({
      status: statusFilter,
      category: categoryFilter,
      search: debouncedSearch,
    })
      .then((data) => {
        if (!active) return;
        setQueries(data.queries || []);
        if (data.stats) setStats(data.stats);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err.response?.data?.message || 'Unable to load farmer queries.'
        );
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [statusFilter, categoryFilter, debouncedSearch]);

  const handleSubmitAnswer = async (query) => {
    const answerText = (
      draftAnswers[query._id] !== undefined
        ? draftAnswers[query._id]
        : query.answer || ''
    ).trim();

    if (answerText.length < 5) {
      setError('Expert response must be at least 5 characters.');
      return;
    }

    setSavingId(query._id);
    setError('');
    setActionMsg('');

    try {
      await answerExpertQueryRequest(query._id, answerText);
      setActionMsg(`Response saved for "${query.subject}".`);
      await loadQueries();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to save expert response.'
      );
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-lime-50 p-6">
        <StatusBadge variant="green">
          <Sprout className="h-3.5 w-3.5" />
          Agricultural Expert Workspace
        </StatusBadge>
        <h1 className="mt-3 text-2xl sm:text-3xl font-bold text-slate-900">
          Welcome, {user?.name}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Review farmer crop, soil, pest, and irrigation questions and provide
          practical agricultural guidance.
        </p>
      </div>

      {/* Metrics */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-sm text-slate-500">
            <span>Total Queries</span>
            <MessageSquareText className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {stats.total}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-sm text-slate-500">
            <span>Pending Response</span>
            <Clock className="h-5 w-5 text-amber-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-amber-700">
            {stats.pending}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-sm text-slate-500">
            <span>Answered</span>
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-emerald-700">
            {stats.answered}
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap gap-2">
          {FILTER_TABS.map((tab) => {
            const active = statusFilter === tab.key;
            const count =
              tab.key === 'all' ? stats.total : stats[tab.key] ?? 0;

            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-emerald-600 text-white'
                    : 'border border-slate-200 bg-[#f8faf8] text-slate-700 hover:bg-emerald-50'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] ${
                    active
                      ? 'bg-emerald-700 text-white'
                      : 'bg-white text-slate-700'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid gap-3 sm:grid-cols-12">
          <div className="relative sm:col-span-8">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by subject, crop name, question, or farmer name..."
              aria-label="Search farmer queries"
              className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-9 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="sm:col-span-4">
            <select
              aria-label="Filter by query category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
            >
              <option value="all">All Categories</option>
              {EXPERT_QUERY_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {actionMsg && (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{actionMsg}</span>
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[36vh] items-center justify-center">
          <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Loading farmer queries...</span>
          </div>
        </div>
      ) : queries.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-emerald-100 bg-white p-10 text-center shadow-xs">
          <MessageSquareText className="mx-auto h-10 w-10 text-emerald-600" />
          <h2 className="mt-4 text-lg font-semibold text-slate-900">
            No Matching Queries
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            There are no farmer queries matching the current filters.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {queries.map((q) => {
            const badge = getQueryStatusMeta(q.status);
            const currentDraft =
              draftAnswers[q._id] !== undefined
                ? draftAnswers[q._id]
                : q.answer || '';
            const isSaving = savingId === q._id;

            return (
              <div
                key={q._id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge variant={badge.variant}>
                        {badge.label}
                      </StatusBadge>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                        {q.category}
                      </span>
                      {q.cropName && (
                        <StatusBadge variant="slate">
                          Crop: {q.cropName}
                        </StatusBadge>
                      )}
                    </div>

                    <h2 className="mt-2 text-lg font-bold text-slate-900">
                      {q.subject}
                    </h2>
                    <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                      {q.question}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-[#f8faf8] p-3 text-xs space-y-1 shrink-0 sm:min-w-[210px]">
                    <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                      <User className="h-3.5 w-3.5 text-emerald-600" />
                      {q.farmer?.name || 'Farmer'}
                    </div>
                    {q.farmer?.email && (
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Mail className="h-3.5 w-3.5 text-emerald-600" />
                        {q.farmer.email}
                      </div>
                    )}
                    <div className="text-slate-400">
                      Asked {new Date(q.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>

                {/* Expert Answer Form */}
                <div className="space-y-2">
                  <label
                    htmlFor={`answer-${q._id}`}
                    className="block text-xs font-semibold text-slate-700"
                  >
                    {q.status === 'answered'
                      ? `Expert Response${q.expert?.name ? ` (${q.expert.name})` : ''}`
                      : 'Write Expert Response'}
                  </label>
                  <textarea
                    id={`answer-${q._id}`}
                    rows={3}
                    value={currentDraft}
                    onChange={(e) =>
                      setDraftAnswers((prev) => ({
                        ...prev,
                        [q._id]: e.target.value,
                      }))
                    }
                    placeholder="Provide clear diagnostic guidance, recommended dosage/practices, and preventive tips..."
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => handleSubmitAnswer(q)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 transition-colors"
                    >
                      {isSaving ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                      {q.status === 'answered'
                        ? 'Update Response'
                        : 'Submit Response'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default ExpertDashboardPage;
