import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  MessageSquareText,
  Search,
  User,
  UserCheck,
  X,
} from 'lucide-react';
import AdminNav from '../../components/admin/AdminNav';
import StatusBadge from '../../components/common/StatusBadge';
import { getAdminExpertQueriesRequest } from '../../services/adminService';
import {
  EXPERT_QUERY_CATEGORIES,
  getQueryStatusMeta,
} from '../../utils/supportConstants';

/**
 * Read-only Administrator monitoring view of Farmer–Expert queries and expert responses.
 */
function AdminExpertQueriesPage() {
  const [queries, setQueries] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, answered: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;

    getAdminExpertQueriesRequest({
      status: statusFilter,
      category: categoryFilter,
      search: debouncedSearch,
    })
      .then((data) => {
        if (active) {
          setQueries(data.queries || []);
          if (data.stats) setStats(data.stats);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message || 'Unable to load expert queries.'
          );
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [statusFilter, categoryFilter, debouncedSearch]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <AdminNav />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Expert Queries Oversight
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Monitor farmer agricultural queries and verified Agricultural Expert
            responses. Answering remains restricted to Agricultural Experts.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <StatusBadge variant="slate">Total: {stats.total}</StatusBadge>
          <StatusBadge variant="amber">
            <Clock className="h-3.5 w-3.5" />
            Pending: {stats.pending}
          </StatusBadge>
          <StatusBadge variant="green">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Answered: {stats.answered}
          </StatusBadge>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs grid gap-3 md:grid-cols-12">
        <div className="relative md:col-span-6">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by subject, crop, farmer, or expert..."
            aria-label="Search expert queries"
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

        <div className="md:col-span-3">
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="answered">Answered</option>
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            aria-label="Filter by category"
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

      {error && (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[38vh] items-center justify-center">
          <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Loading expert queries...</span>
          </div>
        </div>
      ) : queries.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-emerald-100 bg-white p-10 text-center shadow-xs">
          <MessageSquareText className="mx-auto h-10 w-10 text-emerald-600" />
          <h2 className="mt-4 text-lg font-semibold text-slate-900">
            No Matching Expert Queries
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            No farmer-expert queries matched your filters.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {queries.map((q) => {
            const badge = getQueryStatusMeta(q.status);
            return (
              <div
                key={q._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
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
                  <span className="text-xs text-slate-400">
                    {new Date(q.createdAt).toLocaleString()}
                  </span>
                </div>

                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    {q.subject}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">{q.question}</p>
                </div>

                <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <User className="h-3.5 w-3.5 text-emerald-600" />
                    Farmer: {q.farmer?.name || 'Farmer'} (
                    {q.farmer?.email || '—'})
                  </span>
                  {q.expert?.name && (
                    <span className="inline-flex items-center gap-1">
                      <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
                      Answered by: {q.expert.name}
                    </span>
                  )}
                </div>

                {q.answer && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 text-xs sm:text-sm text-slate-800">
                    <strong className="text-emerald-900">Expert Answer:</strong>{' '}
                    {q.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default AdminExpertQueriesPage;
