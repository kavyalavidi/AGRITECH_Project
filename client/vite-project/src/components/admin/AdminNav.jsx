import { NavLink } from 'react-router-dom';
import {
  BookOpen,
  Flag,
  Landmark,
  LayoutDashboard,
  MessageSquareText,
  Package,
  ShoppingBag,
  Users,
} from 'lucide-react';

const ADMIN_TABS = [
  { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/lands', label: 'Lands', icon: Landmark },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/complaints', label: 'Complaints', icon: Flag },
  { to: '/admin/expert-queries', label: 'Expert Queries', icon: MessageSquareText },
  { to: '/admin/agri-info', label: 'Agri Info', icon: BookOpen },
];

/**
 * Shared navigation strip across all Administrator management pages.
 */
function AdminNav() {
  return (
    <nav
      aria-label="Admin sections"
      className="mb-6 flex flex-wrap gap-2 rounded-2xl border border-emerald-100 bg-white p-2.5 shadow-xs"
    >
      {ADMIN_TABS.map((tab) => {
        const Icon = tab.icon;
        return (
          <NavLink
            key={tab.to}
            to={tab.to}
            className={({ isActive }) =>
              `inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                isActive
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-800'
              }`
            }
          >
            <Icon className="h-4 w-4" />
            <span>{tab.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}

export default AdminNav;
