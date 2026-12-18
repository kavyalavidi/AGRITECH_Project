import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Send,
  ShieldAlert,
} from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { createLeaseRequest } from '../../services/leaseRequestService';
import { getLeaseRequestStatusMeta } from '../../utils/landConstants';

/**
 * Farmer-restricted Lease Request form rendered on the Land Details page.
 */
function LeaseRequestForm({ land, existingRequest, onSubmitted }) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  const [formData, setFormData] = useState({
    proposedDuration: land.leaseDuration || '',
    proposedLeasePrice: land.expectedLeasePrice ?? '',
    plannedCrops: '',
    farmerPhone: user?.phone || '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (!isAuthenticated) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <p className="text-sm text-emerald-900">
          Interested in leasing this agricultural land? Sign in as a{' '}
          <strong>Farmer</strong> to submit a lease request.
        </p>
        <Link
          to="/login"
          state={{ from: location }}
          className="inline-flex shrink-0 items-center justify-center rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
        >
          Login as Farmer
        </Link>
      </div>
    );
  }

  if (user?.role !== 'farmer') {
    return (
      <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5" />
        <span>
          Signed in as <strong>{user?.role}</strong>. Submitting land lease
          requests is restricted to authenticated Farmer accounts.
        </span>
      </div>
    );
  }

  if (existingRequest) {
    const badge = getLeaseRequestStatusMeta(existingRequest.status);
    return (
      <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-xs space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900">
            Your Lease Request
          </h2>
          <StatusBadge variant={badge.variant}>{badge.label}</StatusBadge>
        </div>
        <p className="text-sm text-slate-600">
          You submitted a request for{' '}
          <strong>{existingRequest.proposedDuration}</strong> to grow{' '}
          <strong>{existingRequest.plannedCrops}</strong>.
        </p>
        {existingRequest.landownerResponse && (
          <p className="rounded-xl bg-[#f8faf8] p-3 text-xs text-slate-700">
            <strong>Landowner note:</strong> {existingRequest.landownerResponse}
          </p>
        )}
        <Link
          to="/farmer/lease-requests"
          className="inline-flex text-sm font-semibold text-emerald-700 hover:underline"
        >
          Track all my lease requests →
        </Link>
      </div>
    );
  }

  if (land.availabilityStatus !== 'available') {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm font-medium text-slate-700">
        This land listing is currently marked as{' '}
        <strong>{land.availabilityStatus}</strong> and is not accepting new
        lease requests.
      </div>
    );
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.proposedDuration.trim()) {
      setError('Please enter your proposed lease duration.');
      return;
    }
    if (!formData.plannedCrops.trim()) {
      setError('Please specify the crops you plan to cultivate.');
      return;
    }
    if (!formData.message.trim() || formData.message.trim().length < 5) {
      setError('Please enter a short message (at least 5 characters).');
      return;
    }

    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      const res = await createLeaseRequest({
        landId: land._id,
        proposedDuration: formData.proposedDuration.trim(),
        proposedLeasePrice:
          formData.proposedLeasePrice !== ''
            ? Number(formData.proposedLeasePrice)
            : undefined,
        plannedCrops: formData.plannedCrops.trim(),
        farmerPhone: formData.farmerPhone.trim(),
        message: formData.message.trim(),
      });
      setSuccess(res.message || 'Lease request submitted successfully.');
      if (onSubmitted && res.leaseRequest) {
        onSubmitted(res.leaseRequest);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to submit lease request.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-bold text-slate-900">
        Submit Farmer Lease Request
      </h2>
      <p className="mt-1 text-xs sm:text-sm text-slate-600">
        Share your proposed duration, planned crops, and contact details with
        the landowner.
      </p>

      {error && (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="req-duration"
              className="block text-xs font-medium text-slate-700"
            >
              Proposed Lease Duration *
            </label>
            <input
              id="req-duration"
              name="proposedDuration"
              type="text"
              value={formData.proposedDuration}
              onChange={handleChange}
              placeholder="e.g., 1 Year / 2 Years"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
              required
            />
          </div>

          <div>
            <label
              htmlFor="req-price"
              className="block text-xs font-medium text-slate-700"
            >
              Proposed Offer (₹ {land.pricePeriod})
            </label>
            <input
              id="req-price"
              name="proposedLeasePrice"
              type="number"
              min="1"
              value={formData.proposedLeasePrice}
              onChange={handleChange}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
            />
          </div>

          <div>
            <label
              htmlFor="req-crops"
              className="block text-xs font-medium text-slate-700"
            >
              Planned Crops *
            </label>
            <input
              id="req-crops"
              name="plannedCrops"
              type="text"
              value={formData.plannedCrops}
              onChange={handleChange}
              placeholder="e.g., Paddy, Vegetables, Groundnut"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
              required
            />
          </div>

          <div>
            <label
              htmlFor="req-phone"
              className="block text-xs font-medium text-slate-700"
            >
              Contact Phone
            </label>
            <input
              id="req-phone"
              name="farmerPhone"
              type="tel"
              value={formData.farmerPhone}
              onChange={handleChange}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="req-message"
            className="block text-xs font-medium text-slate-700"
          >
            Message to Landowner *
          </label>
          <textarea
            id="req-message"
            name="message"
            rows={3}
            value={formData.message}
            onChange={handleChange}
            placeholder="Introduce your farming experience and cultivation plan for this plot..."
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
            required
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60 transition-colors"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          Send Lease Request
        </button>
      </form>
    </div>
  );
}

export default LeaseRequestForm;
