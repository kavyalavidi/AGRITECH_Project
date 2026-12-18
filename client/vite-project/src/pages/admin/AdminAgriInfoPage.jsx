import { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Loader2,
  Pencil,
  PlusCircle,
  Power,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import AdminNav from '../../components/admin/AdminNav';
import StatusBadge from '../../components/common/StatusBadge';
import {
  createAdminAgriInfoRequest,
  deleteAdminAgriInfoRequest,
  getAdminAgriInfoRequest,
  updateAdminAgriInfoRequest,
  updateAdminAgriInfoStatusRequest,
} from '../../services/adminService';

const SECTION_OPTIONS = [
  { key: 'crops', label: 'Crops & Recommendations' },
  { key: 'weather', label: 'Weather (Sample / Demo)' },
  { key: 'market_prices', label: 'Market Prices (Sample / Demo)' },
  { key: 'tips', label: 'Farming Tips' },
  { key: 'inputs', label: 'Fertilizers & Pesticides' },
  { key: 'schemes', label: 'Government Schemes' },
];

const EMPTY_FORM = {
  section: 'crops',
  title: '',
  category: '',
  summary: '',
  tags: '',
  dataLabel: 'Reference Guide',
  isSampleData: true,
  detailsJson: '{}',
};

/**
 * Administrator Agricultural Information Content Management page (add, edit, activate/deactivate, delete).
 */
function AdminAgriInfoPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const [sectionFilter, setSectionFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const [busyId, setBusyId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadItems = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAdminAgriInfoRequest({
        section: sectionFilter,
        status: statusFilter,
        search: debouncedSearch,
      });
      setItems(data.items || []);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load agricultural content.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    getAdminAgriInfoRequest({
      section: sectionFilter,
      status: statusFilter,
      search: debouncedSearch,
    })
      .then((data) => {
        if (active) {
          setItems(data.items || []);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message || 'Unable to load agricultural content.'
          );
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [sectionFilter, statusFilter, debouncedSearch]);

  const openCreateForm = () => {
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setShowForm(true);
    setError('');
    setActionMsg('');
  };

  const openEditForm = (item) => {
    setEditingId(item._id);
    setFormData({
      section: item.section,
      title: item.title,
      category: item.category,
      summary: item.summary,
      tags: Array.isArray(item.tags) ? item.tags.join(', ') : '',
      dataLabel: item.dataLabel || 'Reference Guide',
      isSampleData: Boolean(item.isSampleData),
      detailsJson: JSON.stringify(item.details || {}, null, 2),
    });
    setShowForm(true);
    setError('');
    setActionMsg('');
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (
      !formData.title.trim() ||
      !formData.category.trim() ||
      !formData.summary.trim()
    ) {
      setError('Title, category, and summary are required.');
      return;
    }

    let parsedDetails;
    try {
      parsedDetails = formData.detailsJson.trim()
        ? JSON.parse(formData.detailsJson)
        : {};
    } catch {
      setError('Structured Details must be valid JSON.');
      return;
    }

    const isDemoSection =
      formData.section === 'weather' || formData.section === 'market_prices';

    const payload = {
      section: formData.section,
      title: formData.title.trim(),
      category: formData.category.trim(),
      summary: formData.summary.trim(),
      tags: formData.tags,
      isSampleData: isDemoSection ? true : formData.isSampleData,
      dataLabel: formData.dataLabel.trim(),
      details: parsedDetails,
    };

    setSubmitting(true);
    setError('');
    setActionMsg('');
    try {
      const res = editingId
        ? await updateAdminAgriInfoRequest(editingId, payload)
        : await createAdminAgriInfoRequest(payload);
      setActionMsg(res.message || 'Agricultural content saved.');
      setShowForm(false);
      setEditingId(null);
      await loadItems();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to save agricultural content.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (item) => {
    const nextActive = item.isActive === false;
    setBusyId(item._id);
    setError('');
    setActionMsg('');
    try {
      const res = await updateAdminAgriInfoStatusRequest(item._id, nextActive);
      setActionMsg(res.message || 'Content status updated.');
      await loadItems();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id) => {
    setBusyId(id);
    setError('');
    setActionMsg('');
    try {
      const res = await deleteAdminAgriInfoRequest(id);
      setConfirmDeleteId(null);
      setActionMsg(res.message || 'Content entry deleted.');
      await loadItems();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete entry.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <AdminNav />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Agricultural Information Management
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Add, edit, activate/deactivate, or remove entries across Crops,
            Weather (Sample), Market Prices (Sample), Tips, Inputs, and Govt
            Schemes.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 transition-colors"
        >
          <PlusCircle className="h-4 w-4" />
          Add Content Entry
        </button>
      </div>

      {/* Add / Edit Panel */}
      {showForm && (
        <div className="mt-6 rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-lg font-bold text-slate-900">
              {editingId ? 'Edit Agricultural Content' : 'Add Agricultural Content'}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-slate-400 hover:text-slate-600"
              aria-label="Close form"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleFormSubmit} className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Section *
                </label>
                <select
                  value={formData.section}
                  onChange={(e) => {
                    const sec = e.target.value;
                    const defaultLabel =
                      sec === 'weather'
                        ? 'Sample / Demo Weather Data (Not Live)'
                        : sec === 'market_prices'
                          ? 'Sample / Demo Price Data (Not Live)'
                          : sec === 'schemes'
                            ? 'Public Scheme Overview'
                            : 'Reference Guide';
                    setFormData((prev) => ({
                      ...prev,
                      section: sec,
                      dataLabel: defaultLabel,
                      isSampleData: sec !== 'schemes',
                    }));
                  }}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                >
                  {SECTION_OPTIONS.map((opt) => (
                    <option key={opt.key} value={opt.key}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Category *
                </label>
                <input
                  type="text"
                  value={formData.category}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, category: e.target.value }))
                  }
                  placeholder="e.g., Vegetables / Soil Health / Crop Insurance"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700">
                  Title *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="Entry title..."
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700">
                  Summary *
                </label>
                <textarea
                  rows={2}
                  value={formData.summary}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, summary: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, tags: e.target.value }))
                  }
                  placeholder="e.g., kharif, alluvial, drip"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Data Label (Sample/Demo retained for Weather &amp; Prices)
                </label>
                <input
                  type="text"
                  value={formData.dataLabel}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      dataLabel: e.target.value,
                    }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700">
                  Structured Section Details (JSON)
                </label>
                <textarea
                  rows={4}
                  value={formData.detailsJson}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      detailsJson: e.target.value,
                    }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {editingId ? 'Update Entry' : 'Create Entry'}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filters */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs grid gap-3 md:grid-cols-12">
        <div className="relative md:col-span-6">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by title, category, summary, or tags..."
            aria-label="Search agricultural content"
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
            aria-label="Filter by section"
            value={sectionFilter}
            onChange={(e) => setSectionFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">All Sections</option>
            {SECTION_OPTIONS.map((opt) => (
              <option key={opt.key} value={opt.key}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            aria-label="Filter by visibility status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>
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
        <div className="flex min-h-[38vh] items-center justify-center">
          <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Loading agricultural content...</span>
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-emerald-100 bg-white p-10 text-center shadow-xs">
          <BookOpen className="mx-auto h-10 w-10 text-emerald-600" />
          <h2 className="mt-4 text-lg font-semibold text-slate-900">
            No Content Found
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            No agricultural information records matched your filters.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {items.map((item) => {
            const isActive = item.isActive !== false;
            const isBusy = busyId === item._id;
            const isConfirming = confirmDeleteId === item._id;

            return (
              <div
                key={item._id}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge variant="green">
                      {item.section} • {item.category}
                    </StatusBadge>
                    <StatusBadge variant={isActive ? 'green' : 'slate'}>
                      {isActive ? 'Active' : 'Inactive'}
                    </StatusBadge>
                  </div>
                  <StatusBadge variant={item.isSampleData ? 'amber' : 'slate'}>
                    {item.dataLabel}
                  </StatusBadge>
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-slate-600">
                    {item.summary}
                  </p>
                </div>

                <div className="mt-auto pt-3 border-t border-slate-100">
                  {isConfirming ? (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-rose-700">
                        Delete this entry permanently?
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDelete(item._id)}
                          className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => openEditForm(item)}
                        className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleToggleActive(item)}
                        className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold disabled:opacity-60 ${
                          isActive
                            ? 'border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                            : 'border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                        }`}
                      >
                        <Power className="h-3.5 w-3.5" />
                        {isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item._id)}
                        className="ml-auto inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default AdminAgriInfoPage;
