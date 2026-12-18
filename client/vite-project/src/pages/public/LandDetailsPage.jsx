import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Droplets,
  Landmark,
  Loader2,
  MapPin,
  Maximize2,
  Sprout,
  User,
} from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import LeaseRequestForm from '../../components/land/LeaseRequestForm';
import { useAuth } from '../../context/AuthContext';
import { resolveAssetUrl } from '../../services/api';
import { getPublicLandByIdRequest } from '../../services/landService';
import { getMyLeaseRequests } from '../../services/leaseRequestService';
import { getLandStatusMeta } from '../../utils/landConstants';

/**
 * Land Details page showing full plot specs, photo gallery, and Farmer Lease Request form.
 */
function LandDetailsPage() {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();

  const [land, setLand] = useState(null);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [existingRequest, setExistingRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        const landData = await getPublicLandByIdRequest(id);
        if (!active) return;
        setLand(landData.land);

        if (isAuthenticated && user?.role === 'farmer') {
          try {
            const reqData = await getMyLeaseRequests();
            if (!active) return;
            const match = (reqData.leaseRequests || []).find(
              (r) => r.land?._id === id && r.status !== 'rejected'
            );
            setExistingRequest(match || null);
          } catch {
            // Non-blocking if farmer lease lookup fails
          }
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message || 'Unable to load land listing details.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, [id, isAuthenticated, user?.role]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Loading land details...</span>
        </div>
      </div>
    );
  }

  const statusMeta = getLandStatusMeta(land?.availabilityStatus);
  const images = land?.images || [];
  const activeImage = images[selectedImageIdx] || images[0] || '';

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/land-leasing"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Land Leasing Marketplace
      </Link>

      {error || !land ? (
        <div className="mt-6 rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-xs">
          <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
          <h1 className="mt-4 text-xl font-bold text-slate-900">
            Land Listing Not Found
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {error || 'This land listing could not be loaded.'}
          </p>
          <Link
            to="/land-leasing"
            className="mt-5 inline-flex items-center rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Browse Land Listings
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-8">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Photos Gallery */}
            <div className="lg:col-span-5 space-y-3">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-emerald-50 shadow-xs">
                {activeImage ? (
                  <img
                    src={resolveAssetUrl(activeImage)}
                    alt={land.title}
                    className="h-[260px] sm:h-[420px] w-full object-cover object-center"
                  />
                ) : (
                  <div className="flex h-[260px] sm:h-[420px] w-full flex-col items-center justify-center gap-2 text-emerald-600/70">
                    <Landmark className="h-14 w-14" />
                    <span className="text-sm font-medium">
                      No Land Photographs Uploaded
                    </span>
                  </div>
                )}
              </div>

              {images.length > 1 && (
                <div className="flex flex-wrap gap-2">
                  {images.map((img, idx) => (
                    <button
                      key={img}
                      type="button"
                      onClick={() => setSelectedImageIdx(idx)}
                      className={`h-16 w-20 overflow-hidden rounded-xl border-2 transition-all ${
                        idx === selectedImageIdx
                          ? 'border-emerald-600 ring-2 ring-emerald-200'
                          : 'border-slate-200 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={resolveAssetUrl(img)}
                        alt={`${land.title} ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Land Details */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-emerald-100 bg-white p-6 sm:p-8 shadow-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge variant={statusMeta.variant}>
                    {statusMeta.label}
                  </StatusBadge>
                  <StatusBadge variant="green">
                    {land.soilType} Soil
                  </StatusBadge>
                </div>

                <h1 className="mt-3 text-2xl sm:text-3xl font-bold text-slate-900">
                  {land.title}
                </h1>

                <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-emerald-600" />
                    {land.location?.village}, {land.location?.district},{' '}
                    {land.location?.state}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <User className="h-4 w-4 text-emerald-600" />
                    Owner: {land.landowner?.name || 'Verified Landowner'}
                  </span>
                </div>

                <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                  {land.description}
                </p>

                <div className="mt-6 grid gap-3 sm:grid-cols-2 rounded-xl border border-slate-200 bg-[#f8faf8] p-4 text-sm">
                  <div className="flex items-start gap-2.5">
                    <Maximize2 className="h-4 w-4 text-emerald-600 mt-1 shrink-0" />
                    <div>
                      <span className="block text-xs text-slate-500">
                        Total Land Area
                      </span>
                      <span className="font-bold text-slate-900">
                        {land.totalArea} {land.areaUnit}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <CalendarClock className="h-4 w-4 text-emerald-600 mt-1 shrink-0" />
                    <div>
                      <span className="block text-xs text-slate-500">
                        Expected Lease &amp; Duration
                      </span>
                      <span className="font-bold text-emerald-700">
                        ₹{land.expectedLeasePrice}{' '}
                        <span className="text-xs font-medium text-slate-600">
                          {land.pricePeriod} • {land.leaseDuration}
                        </span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Sprout className="h-4 w-4 text-emerald-600 mt-1 shrink-0" />
                    <div>
                      <span className="block text-xs text-slate-500">
                        Soil Type
                      </span>
                      <span className="font-semibold text-slate-900">
                        {land.soilType}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Droplets className="h-4 w-4 text-emerald-600 mt-1 shrink-0" />
                    <div>
                      <span className="block text-xs text-slate-500">
                        Water Availability
                      </span>
                      <span className="font-semibold text-slate-900">
                        {land.waterAvailability}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Available Facilities */}
                <div className="mt-5">
                  <span className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Available Facilities
                  </span>
                  {land.facilities?.length > 0 ? (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {land.facilities.map((fac) => (
                        <span
                          key={fac}
                          className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          {fac}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-1 text-xs text-slate-500">
                      No additional facilities listed.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Farmer Lease Request Section */}
          <LeaseRequestForm
            land={land}
            existingRequest={existingRequest}
            onSubmitted={(created) => setExistingRequest(created)}
          />
        </div>
      )}
    </div>
  );
}

export default LandDetailsPage;
