import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  MessageSquareText,
  Send,
  Sprout,
  UserCheck,
} from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import {
  createExpertQueryRequest,
  getMyExpertQueriesRequest,
} from '../../services/expertQueryService';
import {
  EXPERT_QUERY_CATEGORIES,
  getQueryStatusMeta,
} from '../../utils/supportConstants';

/**
 * Farmer-only page to submit agricultural questions and view expert responses.
 */
function FarmerQueriesPage() {
  const [queries, setQueries] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, answered: 0 });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [formData, setFormData] = useState({
    subject: '',
    category: EXPERT_QUERY_CATEGORIES[0],
    cropName: '',
    question: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  useEffect(() => {
    let active = true;

    getMyExpertQueriesRequest()
      .then((data) => {
        if (active) {
          setQueries(data.queries || []);
          if (data.stats) setStats(data.stats);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setLoadError(
            err.response?.data?.message ||
              'Unable to load your agricultural queries.'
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
    if (!formData.subject.trim() || formData.subject.trim().length < 3) {
      setFormError('Subject must be at least 3 characters.');
      return;
    }
    if (!formData.question.trim() || formData.question.trim().length < 10) {
      setFormError('Question details must be at least 10 characters.');
      return;
    }

    setSubmitting(true);
    setFormError('');
    setFormSuccess('');

    try {
      const res = await createExpertQueryRequest({
        subject: formData.subject.trim(),
        category: formData.category,
        cropName: formData.cropName.trim(),
        question: formData.question.trim(),
      });

      setFormSuccess(
        res.message || 'Your agricultural query has been submitted.'
      );
      setFormData({
        subject: '',
        category: EXPERT_QUERY_CATEGORIES[0],
        cropName: '',
        question: '',
      });

      const refreshed = await getMyExpertQueriesRequest();
      setQueries(refreshed.queries || []);
      if (refreshed.stats) setStats(refreshed.stats);
    } catch (err) {
      setFormError(
        err.response?.data?.message || 'Failed to submit expert query.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/farmer/dashboard"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Farmer Dashboard
      </Link>

      <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Ask an Agricultural Expert
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Submit crop, soil, pest, or irrigation questions and track expert
            responses.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <StatusBadge variant="slate">Total: {stats.total}</StatusBadge>
          <StatusBadge variant="amber">Pending: {stats.pending}</StatusBadge>
          <StatusBadge variant="green">Answered: {stats.answered}</StatusBadge>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Submit Query Form */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              New Agricultural Question
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Provide clear symptoms, crop stage, or soil details for faster
              guidance.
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
                  htmlFor="query-subject"
                  className="block text-xs font-medium text-slate-700"
                >
                  Subject *
                </label>
                <input
                  id="query-subject"
                  name="subject"
                  type="text"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="e.g., Leaf curl in 40-day tomato crop"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="query-category"
                  className="block text-xs font-medium text-slate-700"
                >
                  Topic Category *
                </label>
                <select
                  id="query-category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                >
                  {EXPERT_QUERY_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="query-crop"
                  className="block text-xs font-medium text-slate-700"
                >
                  Crop Name (Optional)
                </label>
                <input
                  id="query-crop"
                  name="cropName"
                  type="text"
                  value={formData.cropName}
                  onChange={handleChange}
                  placeholder="e.g., Tomato / Paddy / Cotton"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                />
              </div>

              <div>
                <label
                  htmlFor="query-question"
                  className="block text-xs font-medium text-slate-700"
                >
                  Question Details *
                </label>
                <textarea
                  id="query-question"
                  name="question"
                  rows={4}
                  value={formData.question}
                  onChange={handleChange}
                  placeholder="Describe symptoms, recent sprays/fertilizers, soil moisture, and weather..."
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
                Submit Question
              </button>
            </form>
          </div>
        </div>

        {/* My Submitted Queries */}
        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">
            My Submitted Questions ({queries.length})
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
                <span>Loading your queries...</span>
              </div>
            </div>
          ) : queries.length === 0 ? (
            <div className="rounded-2xl border border-emerald-100 bg-white p-8 text-center shadow-xs">
              <MessageSquareText className="mx-auto h-10 w-10 text-emerald-600" />
              <h3 className="mt-3 text-base font-semibold text-slate-900">
                No Questions Submitted Yet
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Use the form on the left to ask an Agricultural Expert about
                crop care, pests, soil, or irrigation.
              </p>
            </div>
          ) : (
            queries.map((q) => {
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
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                          <Sprout className="h-3.5 w-3.5 text-emerald-600" />
                          {q.cropName}
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-400">
                      {new Date(q.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900">
                    {q.subject}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {q.question}
                  </p>

                  {q.status === 'answered' && q.answer ? (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs font-semibold text-emerald-900">
                        <span className="inline-flex items-center gap-1.5">
                          <UserCheck className="h-4 w-4 text-emerald-700" />
                          Expert Response
                          {q.expert?.name ? ` by ${q.expert.name}` : ''}
                        </span>
                        {q.answeredAt && (
                          <span className="font-normal text-emerald-700">
                            {new Date(q.answeredAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                        {q.answer}
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-[#f8faf8] px-3.5 py-2.5 text-xs text-slate-500">
                      Awaiting review by an Agricultural Expert.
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

export default FarmerQueriesPage;
