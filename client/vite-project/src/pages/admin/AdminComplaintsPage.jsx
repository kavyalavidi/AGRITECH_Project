import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Flag,
  Loader2,
  Mail,
  Save,
  Search,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import AdminNav from '../../components/admin/AdminNav';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import {
  getAdminComplaintsRequest,
  updateComplaintStatusRequest,
} from '../../services/complaintService';
import { getRoleLabel } from '../../utils/roles';
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_STATUSES,
  getComplaintStatusMeta,
  getPriorityMeta,
} from '../../utils/supportConstants';

const FILTER_TABS = [
  { key: 'all', label: 'All' },
  { key: 'open', label: 'Open' },
  { key: 'in_review', label: 'In Review' },
  { key: 'resolved', label: 'Resolved' },
  { key: 'dismissed', label: 'Dismissed' },
];

/**
 * Administrator complaints management dashboard to filter, review, and resolve user complaints.
 */
function AdminComplaintsPage() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    open: 0,
    in_review: 0,
    resolved: 0,
    dismissed: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [editsById, setEditsById] = useState({});
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadComplaints = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAdminComplaintsRequest({
        status: statusFilter,
        category: categoryFilter,
        search: debouncedSearch,
      });
      setComplaints(data.complaints || []);
      if (data.stats) setStats(data.stats);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load complaints.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    getAdminComplaintsRequest({
      status: statusFilter,
      category: categoryFilter,
      search: debouncedSearch,
    })
      .then((data) => {
        if (!active) return;
        setComplaints(data.complaints || []);
        if (data.stats) setStats(data.stats);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || 'Unable to load complaints.');
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [statusFilter, categoryFilter, debouncedSearch]);

  const getDraftFor = (complaint) => {
    const saved = editsById[complaint._id];
    return {
      status: saved?.status ?? complaint.status,
      adminNotes: saved?.adminNotes ?? complaint.adminNotes ?? '',
    };
  };

  const updateDraftField = (complaint, field, value) => {
    const current = getDraftFor(complaint);
    setEditsById((prev) => ({
      ...prev,
      [complaint._id]: {
        ...current,
        [field]: value,
      },
    }));
  };

  const handleSave = async (complaint) => {
    const draft = getDraftFor(complaint);
    setSavingId(complaint._id);
    setError('');
    setActionMsg('');

    try {
      await updateComplaintStatusRequest(complaint._id, {
        status: draft.status,
        adminNotes: draft.adminNotes,
      });
      setActionMsg(`Updated complaint "${complaint.title}".`);
      await loadComplaints();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to update complaint status.'
      );
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <AdminNav />

      {/* Header Banner */}
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-lime-50 p-6">
        <StatusBadge variant="green">
          <ShieldCheck className="h-3.5 w-3.5" />
          Administrator Governance
        </StatusBadge>
        <h1 className="mt-3 text-2xl sm:text-3xl font-bold text-slate-900">
          Complaints Management
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Signed in as {user?.name}. Review user complaints, update resolution
          status, and record administrative notes.
        </p>
      </div>

      {/* Stats */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <span className="text-xs font-medium text-slate-500">
            Total Complaints
          </span>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {stats.total}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <span className="text-xs font-medium text-slate-500">Open</span>
          <p className="mt-2 text-3xl font-bold text-slate-800">{stats.open}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <span className="text-xs font-medium text-slate-500">In Review</span>
          <p className="mt-2 text-3xl font-bold text-amber-700">
            {stats.in_review}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <span className="text-xs font-medium text-slate-500">Resolved</span>
          <p className="mt-2 text-3xl font-bold text-emerald-700">
            {stats.resolved}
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
              placeholder="Search by complaint title, description, or user name/email..."
              aria-label="Search complaints"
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
              aria-label="Filter by complaint category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
            >
              <option value="all">All Categories</option>
              {COMPLAINT_CATEGORIES.map((cat) => (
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
            <span>Loading platform complaints...</span>
          </div>
        </div>
      ) : complaints.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-emerald-100 bg-white p-10 text-center shadow-xs">
          <Flag className="mx-auto h-10 w-10 text-emerald-600" />
          <h2 className="mt-4 text-lg font-semibold text-slate-900">
            No Matching Complaints
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            No complaints match the current filter criteria.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {complaints.map((c) => {
            const statusMeta = getComplaintStatusMeta(c.status);
            const priorityMeta = getPriorityMeta(c.priority);
            const draft = getDraftFor(c);
            const isSaving = savingId === c._id;

            return (
              <div
                key={c._id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge variant={statusMeta.variant}>
                        {statusMeta.label}
                      </StatusBadge>
                      <StatusBadge variant={priorityMeta.variant}>
                        {priorityMeta.label}
                      </StatusBadge>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                        {c.category}
                      </span>
                    </div>

                    <h2 className="mt-2 text-lg font-bold text-slate-900">
                      {c.title}
                    </h2>
                    <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                      {c.description}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-[#f8faf8] p-3 text-xs space-y-1 shrink-0 sm:min-w-[220px]">
                    <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                      <User className="h-3.5 w-3.5 text-emerald-600" />
                      {c.submittedBy?.name || 'User'} (
                      {getRoleLabel(c.userRole)})
                    </div>
                    {c.submittedBy?.email && (
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Mail className="h-3.5 w-3.5 text-emerald-600" />
                        {c.submittedBy.email}
                      </div>
                    )}
                    <div className="text-slate-400">
                      Logged {new Date(c.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>

                {/* Admin Update Controls */}
                <div className="grid gap-3 sm:grid-cols-12 items-end">
                  <div className="sm:col-span-3">
                    <label
                      htmlFor={`status-${c._id}`}
                      className="block text-xs font-medium text-slate-700"
                    >
                      Status
                    </label>
                    <select
                      id={`status-${c._id}`}
                      value={draft.status}
                      onChange={(e) =>
                        updateDraftField(c, 'status', e.target.value)
                      }
                      className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                    >
                      {COMPLAINT_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {getComplaintStatusMeta(st).label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-7">
                    <label
                      htmlFor={`notes-${c._id}`}
                      className="block text-xs font-medium text-slate-700"
                    >
                      Administrator Notes
                    </label>
                    <input
                      id={`notes-${c._id}`}
                      type="text"
                      value={draft.adminNotes}
                      onChange={(e) =>
                        updateDraftField(c, 'adminNotes', e.target.value)
                      }
                      placeholder="Add resolution notes or action taken..."
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => handleSave(c)}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 transition-colors"
                    >
                      {isSaving ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4" />
                      )}
                      Save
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

export default AdminComplaintsPage;
