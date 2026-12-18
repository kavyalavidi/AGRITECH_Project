import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Landmark,
  MessageSquareText,
  RefreshCw,
  ShieldCheck,
  ShoppingBasket,
  Sprout,
  Store,
  Users,
  XCircle,
} from 'lucide-react';
import SectionHeading from '../../components/common/SectionHeading';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { checkBackendHealth } from '../../services/api';
import { isBuyerRole, USER_ROLES } from '../../utils/roles';

const PLATFORM_FEATURES = [
  {
    icon: ShoppingBasket,
    title: 'Direct Farmer Marketplace',
    description:
      'Farmers list produce with transparent pricing, stock quantities, and daily or weekly deals directly for buyers.',
    to: '/marketplace',
  },
  {
    icon: Store,
    title: 'Business & Bulk Supply',
    description:
      'Supports eligible Agricultural Shops, Juice Businesses, and Goshalas in sourcing crops, fruits, and fodder.',
    to: '/marketplace',
  },
  {
    icon: BookOpen,
    title: 'Agricultural Information Hub',
    description:
      'Access crop guides, recommendations, fertilizers, pesticides, government schemes, weather, and market insights.',
    to: '/agri-info',
  },
  {
    icon: Landmark,
    title: 'Digital Land Leasing',
    description:
      'Landowners publish soil, water, acreage, and rent details while farmers browse and submit lease requests.',
    to: '/land-leasing',
  },
  {
    icon: MessageSquareText,
    title: 'Expert Query Support',
    description:
      'Submit crop and farming questions to receive practical guidance directly from Agricultural Experts.',
    to: '/expert-support',
  },
  {
    icon: ShieldCheck,
    title: 'Complaints & Governance',
    description:
      'Role-based access, complaint tracking, and an Administrator dashboard to keep the platform safe and reliable.',
    to: '/login',
  },
];

/**
 * Public landing page introducing AgriTech and verifying live backend connectivity.
 */
function HomePage() {
  const { user } = useAuth();
  const isLandowner = user?.role === 'landowner';
  const hideLandLeasing = isBuyerRole(user?.role);
  const visibleFeatures = isLandowner
    ? PLATFORM_FEATURES.filter((feature) => feature.to !== '/marketplace')
    : hideLandLeasing
      ? PLATFORM_FEATURES.filter((feature) => feature.to !== '/land-leasing')
      : PLATFORM_FEATURES;

  const [health, setHealth] = useState({
    loading: true,
    error: null,
    data: null,
  });

  const handleRefreshHealth = async () => {
    setHealth((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const data = await checkBackendHealth();
      setHealth({ loading: false, error: null, data });
    } catch (err) {
      setHealth({
        loading: false,
        error: err.message || 'Unable to reach backend server',
        data: null,
      });
    }
  };

  useEffect(() => {
    let active = true;

    checkBackendHealth()
      .then((data) => {
        if (active) {
          setHealth({ loading: false, error: null, data });
        }
      })
      .catch((err) => {
        if (active) {
          setHealth({
            loading: false,
            error: err.message || 'Unable to reach backend server',
            data: null,
          });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const isBackendUp = Boolean(health.data?.success);
  const isDbConnected = Boolean(health.data?.database?.connected);

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-lime-50">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <StatusBadge variant="green">
                <Sprout className="h-3.5 w-3.5" />
                Digital Agriculture Platform
              </StatusBadge>

              <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
                Empowering Farmers Through{' '}
                <span className="text-emerald-700">Digital Technology</span>
              </h1>

              <p className="mt-5 max-w-2xl text-base sm:text-lg text-slate-600 leading-relaxed">
                AgriTech connects farmers directly with customers, agricultural
                businesses, landowners, agricultural experts, and administrators
                in one centralized platform—reducing middlemen and simplifying
                farm commerce and land leasing.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                {isLandowner ? (
                  <Link
                    to="/landowner/dashboard"
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 transition-colors"
                  >
                    Landowner Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <Link
                    to="/marketplace"
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 transition-colors"
                  >
                    Explore Marketplace
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
                <Link
                  to="/agri-info"
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-5 py-3 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 transition-colors"
                >
                  Agricultural Info Hub
                </Link>
              </div>
            </div>

            {/* Live Backend Connectivity Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                      <Activity className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="text-sm font-bold text-slate-900">
                        System Connection Status
                      </h2>
                      <p className="text-xs text-slate-500">
                        Live check via Axios → Express → MongoDB
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRefreshHealth}
                    disabled={health.loading}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${health.loading ? 'animate-spin' : ''}`}
                    />
                    Refresh
                  </button>
                </div>

                <div className="mt-4 space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Express API</span>
                    {health.loading ? (
                      <StatusBadge variant="amber">Checking...</StatusBadge>
                    ) : isBackendUp ? (
                      <StatusBadge variant="green">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Running (Port {health.data.port})
                      </StatusBadge>
                    ) : (
                      <StatusBadge variant="red">
                        <XCircle className="h-3.5 w-3.5" />
                        Offline
                      </StatusBadge>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">MongoDB Database</span>
                    {health.loading ? (
                      <StatusBadge variant="amber">Checking...</StatusBadge>
                    ) : isDbConnected ? (
                      <StatusBadge variant="green">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Connected ({health.data.database.name})
                      </StatusBadge>
                    ) : (
                      <StatusBadge variant="red">
                        <XCircle className="h-3.5 w-3.5" />
                        Disconnected
                      </StatusBadge>
                    )}
                  </div>

                  {health.error && (
                    <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
                      {health.error}. Ensure the backend server is running on{' '}
                      <code>http://localhost:5001</code>.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Modules Section */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <SectionHeading
          badge="Platform Capabilities"
          title="Built Around Real Farmer Challenges"
          subtitle="Everything needed to connect agricultural producers, buyers, landowners, experts, and administrators in one place."
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleFeatures.map((feature) => {
            const Icon = feature.icon;
            return (
              <Link
                key={feature.title}
                to={feature.to}
                className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-emerald-300 hover:shadow-md"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {feature.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 8 User Roles Section */}
      <section className="border-t border-emerald-100 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <SectionHeading
            badge="Role-Based Ecosystem"
            title="8 Dedicated User Roles"
            subtitle="Each role will receive backend-enforced permissions and a dedicated dashboard in upcoming tasks."
          />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {USER_ROLES.map((role) => (
              <div
                key={role.key}
                className="rounded-xl border border-slate-200 bg-[#f8faf8] p-5"
              >
                <div className="flex items-center gap-2 text-emerald-800 font-semibold">
                  <Users className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>{role.label}</span>
                </div>
                <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {role.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
