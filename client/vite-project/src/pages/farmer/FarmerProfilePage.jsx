import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Droplets,
  Loader2,
  MapPin,
  Sprout,
  Tractor,
  User,
  UserPen,
} from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { getFarmerProfileRequest } from '../../services/farmerService';

/**
 * Displays the authenticated farmer's personal, farm, location, soil, and crop details.
 */
function FarmerProfilePage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    getFarmerProfileRequest()
      .then((data) => {
        if (active) {
          setProfile(data.profile);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!active) return;
        if (err.response?.status === 404) {
          setNotFound(true);
        } else {
          setError(
            err.response?.data?.message || 'Unable to load farmer profile.'
          );
        }
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Loading farm profile...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/farmer/dashboard"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Farmer Dashboard
      </Link>

      {error && (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {notFound ? (
        <div className="mt-6 rounded-2xl border border-emerald-100 bg-white p-8 text-center shadow-sm">
          <Tractor className="mx-auto h-10 w-10 text-emerald-600" />
          <h1 className="mt-4 text-2xl font-bold text-slate-900">
            No Farm Profile Yet
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Set up your farm profile so buyers and the platform know your farm
            location, soil type, irrigation, and main crops.
          </p>
          <Link
            to="/farmer/profile/edit"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
          >
            <UserPen className="h-4 w-4" />
            Create Farm Profile
          </Link>
        </div>
      ) : (
        profile && (
          <div className="mt-6 rounded-2xl border border-emerald-100 bg-white p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-6">
              <div>
                <StatusBadge variant="green">Verified Farmer Profile</StatusBadge>
                <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900">
                  {profile.farmName}
                </h1>
                <p className="text-sm text-slate-600">
                  Managed by {profile.farmerName}
                </p>
              </div>

              <Link
                to="/farmer/profile/edit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
              >
                <UserPen className="h-4 w-4" />
                Edit Profile
              </Link>
            </div>

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {/* Personal Info */}
              <div className="rounded-xl border border-slate-200 bg-[#f8faf8] p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <User className="h-4 w-4 text-emerald-600" />
                  Personal Information
                </div>
                <dl className="mt-3 space-y-2 text-sm">
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Farmer Name</dt>
                    <dd className="font-medium text-slate-900">
                      {profile.farmerName}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Account Email</dt>
                    <dd className="font-medium text-slate-900">
                      {profile.user?.email || user?.email}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Phone</dt>
                    <dd className="font-medium text-slate-900">
                      {profile.user?.phone || user?.phone}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Farm Info */}
              <div className="rounded-xl border border-slate-200 bg-[#f8faf8] p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <Tractor className="h-4 w-4 text-emerald-600" />
                  Farm Information
                </div>
                <dl className="mt-3 space-y-2 text-sm">
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Farm Name</dt>
                    <dd className="font-medium text-slate-900">
                      {profile.farmName}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Total Land Area</dt>
                    <dd className="font-medium text-slate-900">
                      {profile.totalLandArea} {profile.landAreaUnit}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Farming Experience</dt>
                    <dd className="font-medium text-slate-900">
                      {profile.farmingExperience ?? 0} years
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Location */}
              <div className="rounded-xl border border-slate-200 bg-[#f8faf8] p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <MapPin className="h-4 w-4 text-emerald-600" />
                  Location Details
                </div>
                <dl className="mt-3 space-y-2 text-sm">
                  {profile.address && (
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-500">Address</dt>
                      <dd className="font-medium text-slate-900 text-right">
                        {profile.address}
                      </dd>
                    </div>
                  )}
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Village</dt>
                    <dd className="font-medium text-slate-900">
                      {profile.village}
                    </dd>
                  </div>
                  {profile.mandal && (
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-500">Mandal / Taluk</dt>
                      <dd className="font-medium text-slate-900">
                        {profile.mandal}
                      </dd>
                    </div>
                  )}
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">District & State</dt>
                    <dd className="font-medium text-slate-900">
                      {profile.district}, {profile.state}
                    </dd>
                  </div>
                  {profile.pincode && (
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-500">Pincode</dt>
                      <dd className="font-medium text-slate-900">
                        {profile.pincode}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              {/* Soil & Irrigation */}
              <div className="rounded-xl border border-slate-200 bg-[#f8faf8] p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <Droplets className="h-4 w-4 text-emerald-600" />
                  Soil & Irrigation Details
                </div>
                <dl className="mt-3 space-y-2 text-sm">
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Soil Type</dt>
                    <dd className="font-medium text-slate-900">
                      {profile.soilType}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Irrigation Type</dt>
                    <dd className="font-medium text-slate-900">
                      {profile.irrigationType}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Main Crops */}
            <div className="mt-6 rounded-xl border border-slate-200 bg-[#f8faf8] p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Sprout className="h-4 w-4 text-emerald-600" />
                Main Crops Grown
              </div>
              {profile.primaryCrops?.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {profile.primaryCrops.map((crop) => (
                    <StatusBadge key={crop} variant="green">
                      {crop}
                    </StatusBadge>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-sm text-slate-500">
                  No primary crops added yet.
                </p>
              )}
            </div>
          </div>
        )
      )}
    </div>
  );
}

export default FarmerProfilePage;
