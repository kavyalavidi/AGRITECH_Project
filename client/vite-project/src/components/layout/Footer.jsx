import { Link } from 'react-router-dom';
import { Sprout } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { isBuyerRole } from '../../utils/roles';

/**
 * Shared footer displaying platform summary and quick navigation links.
 */
function Footer() {
  const { user } = useAuth();
  const isLandowner = user?.role === 'landowner';
  const hideLandLeasing = isBuyerRole(user?.role);

  return (
    <footer className="border-t border-emerald-100 bg-white text-slate-600">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 text-emerald-800 font-bold text-lg">
              <Sprout className="h-5 w-5 text-emerald-600" />
              <span>AgriTech</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Empowering farmers through direct market access, digital land
              leasing, agricultural knowledge, and expert guidance.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">
              Platform Modules
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              {!isLandowner && (
                <li>
                  <Link to="/marketplace" className="hover:text-emerald-700">
                    Direct Marketplace
                  </Link>
                </li>
              )}
              <li>
                <Link to="/agri-info" className="hover:text-emerald-700">
                  Agricultural Knowledge Hub
                </Link>
              </li>
              {!hideLandLeasing && (
                <li>
                  <Link to="/land-leasing" className="hover:text-emerald-700">
                    Digital Land Leasing
                  </Link>
                </li>
              )}
              <li>
                <Link to="/expert-support" className="hover:text-emerald-700">
                  Expert Query Support
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">
              Project Info
            </h3>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
              BTech Academic MERN Stack Project built with React, Vite, Tailwind
              CSS, Node.js, Express, and MongoDB.
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-100 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} AgriTech Platform. Academic Project.</p>
          <p>Empowering Farmers Through Digital Technology</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
