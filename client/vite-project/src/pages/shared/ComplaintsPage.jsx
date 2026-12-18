import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Flag,
  Loader2,
  Send,
  ShieldCheck,
} from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import {
  createComplaintRequest,
  getMyComplaintsRequest,
} from '../../services/complaintService';
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_PRIORITIES,
  getComplaintStatusMeta,
  getPriorityMeta,
} from '../../utils/supportConstants';

/**
 * Authenticated user page for submitting complaints and tracking their resolution status.
 */
function ComplaintsPage() {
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
  const [loadError, setLoadError] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    category: COMPLAINT_CATEGORIES[0],
    priority: 'medium',
    description: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  useEffect(() => {
    let active = true;

    getMyComplaintsRequest()
      .then((data) => {
        if (active) {
          setComplaints(data.complaints || []);
          if (data.stats) setStats(data.stats);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setLoadError(
            err.response?.data?.message || 'Unable to load your complaints.'
          );
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formError) setFormError('');
    if (formSuccess) setFormSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || formData.title.trim().length < 3) {
      setFormError('Complaint title must be at least 3 characters.');
      return;
    }
    if (!formData.description.trim() || formData.description.trim().length < 10) {
      setFormError('Description must be at least 10 characters.');
      return;
    }

    setSubmitting(true);
    setFormError('');
    setFormSuccess('');

    try {
      const res = await createComplaintRequest({
        title: formData.title.trim(),
        category: formData.category,
        priority: formData.priority,
        description: formData.description.trim(),
      });

      setFormSuccess(res.message || 'Complaint submitted successfully.');
      setFormData({
        title: '',
        category: COMPLAINT_CATEGORIES[0],
        priority: 'medium',
        description: '',
      });

      const refreshed = await getMyComplaintsRequest();
      setComplaints(refreshed.complaints || []);
      if (refreshed.stats) setStats(refreshed.stats);
    } catch (err) {
      setFormError(
        err.response?.data?.message || 'Failed to submit complaint.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/account"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Account
      </Link>

      <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Complaints &amp; Issue Tracking
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Report issues with listings, orders, land leasing, or platform
            behavior and track administrator updates.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <StatusBadge variant="slate">Total: {stats.total}</StatusBadge>
          <StatusBadge variant="amber">
            Active: {stats.open + stats.in_review}
          </StatusBadge>
          <StatusBadge variant="green">Resolved: {stats.resolved}</StatusBadge>
        </div>
      </div>

      {user?.role === 'admin' && (
        <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <span>
            You are signed in as an Administrator. Manage all user complaints in
            the Admin Complaints Dashboard.
          </span>
          <Link
            to="/admin/complaints"
            className="shrink-0 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            Open Admin Complaints
          </Link>
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Complaint Form */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Submit a Complaint
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              All complaints are logged with your account and reviewed by an
              Administrator.
            </p>

            {formError && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs sm:text-sm text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            {formSuccess && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs sm:text-sm text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{formSuccess}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="complaint-title"
                  className="block text-xs font-medium text-slate-700"
                >
                  Complaint Title *
                </label>
                <input
                  id="complaint-title"
                  name="title"
                  type="text"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g., Incorrect stock quantity listed"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                  required
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="complaint-category"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Category *
                  </label>
                  <select
                    id="complaint-category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                  >
                    {COMPLAINT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="complaint-priority"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Priority
                  </label>
                  <select
                    id="complaint-priority"
                    name="priority"
                    value={formData.priority}
                    onChange={handleChange}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                  >
                    {COMPLAINT_PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        {p.charAt(0).toUpperCase() + p.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="complaint-description"
                  className="block text-xs font-medium text-slate-700"
                >
                  Description *
                </label>
                <textarea
                  id="complaint-description"
                  name="description"
                  rows={4}
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe what happened, including product/land title or date..."
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60 transition-colors"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                Submit Complaint
              </button>
            </form>
          </div>
        </div>

        {/* My Complaints List */}
        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">
            My Submitted Complaints ({complaints.length})
          </h2>

          {loadError && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
              <span>{loadError}</span>
            </div>
          )}

          {loading ? (
            <div className="flex min-h-[25vh] items-center justify-center">
              <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Loading your complaints...</span>
              </div>
            </div>
          ) : complaints.length === 0 ? (
            <div className="rounded-2xl border border-emerald-100 bg-white p-8 text-center shadow-xs">
              <Flag className="mx-auto h-10 w-10 text-emerald-600" />
              <h3 className="mt-3 text-base font-semibold text-slate-900">
                No Complaints Submitted
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                If you encounter any issue on AgriTech, submit a complaint using
                the form to track its resolution status here.
              </p>
            </div>
          ) : (
            complaints.map((c) => {
              const statusMeta = getComplaintStatusMeta(c.status);
              const priorityMeta = getPriorityMeta(c.priority);

              return (
                <div
                  key={c._id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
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
                    <span className="text-xs text-slate-400">
                      {new Date(c.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900">
                    {c.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {c.description}
                  </p>

                  {c.adminNotes ? (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 text-xs space-y-1">
                      <div className="flex items-center gap-1.5 font-semibold text-emerald-900">
                        <ShieldCheck className="h-4 w-4 text-emerald-700" />
                        Administrator Update
                        {c.handledBy?.name ? ` (${c.handledBy.name})` : ''}
                      </div>
                      <p className="text-slate-800 leading-relaxed">
                        {c.adminNotes}
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-[#f8faf8] px-3.5 py-2 text-xs text-slate-500">
                      Status: {statusMeta.label}. No administrator notes added
                      yet.
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default ComplaintsPage;
