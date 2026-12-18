import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  Flag,
  LogIn,
  MessageSquareText,
  ShieldCheck,
  Sprout,
  UserPlus,
} from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { getRoleLabel } from '../../utils/roles';

/**
 * Unified Expert Support & Complaints hub routing users to role-appropriate tools.
 */
function ExpertSupportPage() {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-lime-50 p-6 sm:p-8">
        <StatusBadge variant="green">
          <MessageSquareText className="h-3.5 w-3.5" />
          Advisory &amp; Governance Support
        </StatusBadge>
        <h1 className="mt-3 text-2xl sm:text-3xl font-bold text-slate-900">
          Expert Query Support &amp; Complaints
        </h1>
        <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-600">
          Farmers can ask Agricultural Experts about crops, soil, pests, and
          irrigation. All registered users can submit and track platform
          complaints handled by Administrators.
        </p>
      </div>

      {!isAuthenticated && (
        <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl border border-emerald-200 bg-white p-6 shadow-xs">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Sign In to Access Support Tools
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Log in or register to submit expert questions (Farmers), answer
              queries (Agricultural Experts), or file and track complaints.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/login"
              state={{ from: location }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
            >
              <LogIn className="h-4 w-4" />
              Login
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
            >
              <UserPlus className="h-4 w-4" />
              Register
            </Link>
          </div>
        </div>
      )}

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {/* Expert Queries Card */}
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Sprout className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Agricultural Expert Queries
              </h2>
              <p className="text-xs text-slate-500">
                Direct Q&amp;A between Farmers and verified Agricultural Experts
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm text-slate-600 leading-relaxed">
            Farmers can ask questions about crop diseases, fertilizers, soil
            care, and irrigation. Agricultural Experts review pending questions
            and publish actionable guidance.
          </p>

          <div className="mt-auto pt-5">
            {!isAuthenticated ? (
              <Link
                to="/login"
                state={{ from: location }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
              >
                Sign In to Ask or Answer
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : user?.role === 'farmer' ? (
              <Link
                to="/farmer/queries"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
              >
                Ask Expert &amp; View Responses
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : user?.role === 'expert' ? (
              <Link
                to="/expert/dashboard"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
              >
                Open Expert Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <div className="rounded-xl border border-slate-200 bg-[#f8faf8] px-4 py-2.5 text-xs text-slate-600">
                Signed in as <strong>{getRoleLabel(user?.role)}</strong>.
                Expert query submission is reserved for Farmer accounts, and
                answering is reserved for Agricultural Experts.
              </div>
            )}
          </div>
        </div>

        {/* Complaints Card */}
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              {user?.role === 'admin' ? (
                <ShieldCheck className="h-5 w-5" />
              ) : (
                <Flag className="h-5 w-5" />
              )}
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {user?.role === 'admin'
                  ? 'Administrator Complaints Portal'
                  : 'User Complaints & Tracking'}
              </h2>
              <p className="text-xs text-slate-500">
                Report issues and track administrator resolution status
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm text-slate-600 leading-relaxed">
            Report product quality concerns, land leasing issues, or account
            bugs. Administrators review, update status, and resolve complaints.
          </p>

          <div className="mt-auto pt-5 flex flex-wrap gap-3">
            {!isAuthenticated ? (
              <Link
                to="/login"
                state={{ from: location }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
              >
                Sign In to Submit Complaint
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : user?.role === 'admin' ? (
              <Link
                to="/admin/complaints"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
              >
                Manage All Complaints
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <Link
                to="/complaints"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
              >
                Submit or Track Complaints
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ExpertSupportPage;
