import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Menu, ShoppingCart, Sprout, User, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import {
  getDashboardRouteForRole,
  getRoleLabel,
} from '../../utils/roles';
import StatusBadge from '../common/StatusBadge';

const DASHBOARD_LABELS = {
  farmer: 'Farmer Dashboard',
  customer: 'Customer Dashboard',
  agri_shop: 'Shop Dashboard',
  juice_business: 'Juice Dashboard',
  goshala: 'Goshala Dashboard',
  landowner: 'Landowner Dashboard',
  expert: 'Expert Dashboard',
  admin: 'Admin Dashboard',
};

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/marketplace', label: 'Marketplace' },
  { to: '/agri-info', label: 'Agri Info' },
  { to: '/land-leasing', label: 'Land Leasing' },
  { to: '/expert-support', label: 'Expert Support' },
];

const BUSINESS_BUYER_NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/marketplace', label: 'Marketplace' },
  { to: '/orders', label: 'My Orders' },
  { to: '/agri-info', label: 'Agri Info' },
  { to: '/complaints', label: 'Complaints' },
];

/**
 * Responsive navigation bar shared across all pages, integrated with AuthContext.
 */
function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const { cart, isBuyer } = useCart();
  const navigate = useNavigate();

  const dashboardLink =
    user?.role && DASHBOARD_LABELS[user.role]
      ? {
          to: getDashboardRouteForRole(user.role),
          label: DASHBOARD_LABELS[user.role],
        }
      : null;

  const visibleNavLinks =
    user?.role === 'landowner'
      ? NAV_LINKS.filter((item) => item.to !== '/marketplace')
      : user?.role === 'customer'
        ? NAV_LINKS.filter((item) => item.to !== '/land-leasing')
        : user?.role === 'agri_shop' ||
            user?.role === 'juice_business' ||
            user?.role === 'goshala'
          ? BUSINESS_BUYER_NAV_LINKS
          : NAV_LINKS;

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/login');
  };

  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-emerald-50 text-emerald-700'
        : 'text-slate-600 hover:text-emerald-700 hover:bg-emerald-50/60'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-emerald-800 font-bold text-xl tracking-tight"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white shadow-sm">
            <Sprout className="h-5 w-5" />
          </span>
          <span>AgriTech</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {visibleNavLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={linkClass}
              end={item.to === '/'}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          {isAuthenticated ? (
            <>
              {dashboardLink && (
                <Link
                  to={dashboardLink.to}
                  className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700 transition-colors"
                >
                  {dashboardLink.label}
                </Link>
              )}
              {isBuyer && (
                <Link
                  to="/cart"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700 transition-colors"
                >
                  <ShoppingCart className="h-4 w-4" />
                  Cart ({cart.totalQuantity || 0})
                </Link>
              )}
              <Link
                to="/account"
                className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/60 px-3 py-1.5 text-sm font-medium text-emerald-900 hover:bg-emerald-100 transition-colors"
              >
                <User className="h-4 w-4 text-emerald-700" />
                <span>{user?.name}</span>
                <StatusBadge variant="green">
                  {getRoleLabel(user?.role)}
                </StatusBadge>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50 transition-colors"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50 transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-emerald-700 transition-colors"
              >
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-emerald-100 bg-white px-4 py-3 space-y-1">
          {visibleNavLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block rounded-lg px-3 py-2 text-sm font-medium ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'text-slate-700 hover:bg-emerald-50'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-3 mt-2 border-t border-slate-100 flex flex-wrap gap-2">
            {isAuthenticated ? (
              <>
                {dashboardLink && (
                  <Link
                    to={dashboardLink.to}
                    onClick={() => setMobileOpen(false)}
                    className="w-full text-center rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                  >
                    {dashboardLink.label}
                  </Link>
                )}
                {isBuyer && (
                  <Link
                    to="/cart"
                    onClick={() => setMobileOpen(false)}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    Cart ({cart.totalQuantity || 0})
                  </Link>
                )}
                <Link
                  to="/account"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center rounded-lg border border-emerald-200 bg-emerald-50/60 px-3 py-2 text-sm font-medium text-emerald-800"
                >
                  {user?.name} ({getRoleLabel(user?.role)})
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg border border-rose-200 px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center rounded-lg border border-emerald-200 px-3 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
