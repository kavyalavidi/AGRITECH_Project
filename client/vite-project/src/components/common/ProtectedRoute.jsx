import { Link, Navigate, useLocation } from 'react-router-dom';
import { Loader2, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

/**
 * Wraps routes to enforce authentication and optional allowedRoles/disallowedRoles checks.
 * Note: Real authorization is always enforced on the backend as well.
 */
function ProtectedRoute({
  children,
  allowedRoles,
  disallowedRoles,
  requireAuth = true,
}) {
  const { isAuthenticated, loading, user } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Verifying your session...</span>
        </div>
      </div>
    );
  }

  if (requireAuth && !isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const isRoleBlocked =
    (allowedRoles && !allowedRoles.includes(user?.role)) ||
    (isAuthenticated &&
      disallowedRoles &&
      disallowedRoles.includes(user?.role));

  if (isRoleBlocked) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-2xl border border-rose-200 bg-white p-8 shadow-sm">
          <ShieldAlert className="mx-auto h-10 w-10 text-rose-600" />
          <h1 className="mt-4 text-xl font-bold text-slate-900">
            Access Restricted
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Your current role does not have permission to view this page.
          </p>
          {user?.role === 'landowner' && (
            <Link
              to="/landowner/dashboard"
              className="mt-5 inline-flex items-center justify-center rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
            >
              Go to Landowner Dashboard
            </Link>
          )}
          {user?.role === 'customer' && (
            <Link
              to="/customer/dashboard"
              className="mt-5 inline-flex items-center justify-center rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
            >
              Go to Customer Dashboard
            </Link>
          )}
          {user?.role === 'agri_shop' && (
            <Link
              to="/shop/dashboard"
              className="mt-5 inline-flex items-center justify-center rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
            >
              Go to Shop Dashboard
            </Link>
          )}
          {user?.role === 'juice_business' && (
            <Link
              to="/juice/dashboard"
              className="mt-5 inline-flex items-center justify-center rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
            >
              Go to Juice Business Dashboard
            </Link>
          )}
          {user?.role === 'goshala' && (
            <Link
              to="/goshala/dashboard"
              className="mt-5 inline-flex items-center justify-center rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
            >
              Go to Goshala Dashboard
            </Link>
          )}
        </div>
      </div>
    );
  }

  return children;
}

export default ProtectedRoute;
