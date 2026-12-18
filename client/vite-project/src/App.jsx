import { BrowserRouter, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/common/ProtectedRoute';
import MainLayout from './components/layout/MainLayout';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import AdminAgriInfoPage from './pages/admin/AdminAgriInfoPage';
import AdminComplaintsPage from './pages/admin/AdminComplaintsPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminExpertQueriesPage from './pages/admin/AdminExpertQueriesPage';
import AdminLandsPage from './pages/admin/AdminLandsPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import AdminProductsPage from './pages/admin/AdminProductsPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AgriShopDashboardPage from './pages/business/AgriShopDashboardPage';
import GoshalaDashboardPage from './pages/business/GoshalaDashboardPage';
import JuiceBusinessDashboardPage from './pages/business/JuiceBusinessDashboardPage';
import CartPage from './pages/customer/CartPage';
import CustomerDashboardPage from './pages/customer/CustomerDashboardPage';
import CustomerOrdersPage from './pages/customer/CustomerOrdersPage';
import ExpertDashboardPage from './pages/expert/ExpertDashboardPage';
import AddProductPage from './pages/farmer/AddProductPage';
import EditFarmerProfilePage from './pages/farmer/EditFarmerProfilePage';
import EditProductPage from './pages/farmer/EditProductPage';
import FarmerDashboardPage from './pages/farmer/FarmerDashboardPage';
import FarmerLeaseRequestsPage from './pages/farmer/FarmerLeaseRequestsPage';
import FarmerProfilePage from './pages/farmer/FarmerProfilePage';
import FarmerQueriesPage from './pages/farmer/FarmerQueriesPage';
import MyProductsPage from './pages/farmer/MyProductsPage';
import AddLandPage from './pages/landowner/AddLandPage';
import EditLandPage from './pages/landowner/EditLandPage';
import LandownerDashboardPage from './pages/landowner/LandownerDashboardPage';
import LandownerLeaseRequestsPage from './pages/landowner/LandownerLeaseRequestsPage';
import MyLandsPage from './pages/landowner/MyLandsPage';
import AgriInfoPage from './pages/public/AgriInfoPage';
import ExpertSupportPage from './pages/public/ExpertSupportPage';
import HomePage from './pages/public/HomePage';
import LandDetailsPage from './pages/public/LandDetailsPage';
import LandLeasingPage from './pages/public/LandLeasingPage';
import LoginPage from './pages/public/LoginPage';
import MarketplacePage from './pages/public/MarketplacePage';
import PlaceholderPage from './pages/public/PlaceholderPage';
import ProductDetailsPage from './pages/public/ProductDetailsPage';
import RegisterPage from './pages/public/RegisterPage';
import AccountPage from './pages/shared/AccountPage';
import ComplaintsPage from './pages/shared/ComplaintsPage';
import OrderDetailsPage from './pages/shared/OrderDetailsPage';
import { BUYER_ROLES } from './utils/roles';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route
                path="/marketplace"
                element={
                  <ProtectedRoute
                    requireAuth={false}
                    disallowedRoles={['landowner']}
                  >
                    <MarketplacePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/marketplace/:id"
                element={
                  <ProtectedRoute
                    requireAuth={false}
                    disallowedRoles={['landowner']}
                  >
                    <ProductDetailsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/cart"
                element={
                  <ProtectedRoute allowedRoles={BUYER_ROLES}>
                    <CartPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/customer/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['customer']}>
                    <CustomerDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/shop/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['agri_shop']}>
                    <AgriShopDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/juice/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['juice_business']}>
                    <JuiceBusinessDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/goshala/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['goshala']}>
                    <GoshalaDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/orders"
                element={
                  <ProtectedRoute allowedRoles={BUYER_ROLES}>
                    <CustomerOrdersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/orders/:id"
                element={
                  <ProtectedRoute allowedRoles={BUYER_ROLES}>
                    <OrderDetailsPage />
                  </ProtectedRoute>
                }
              />
            <Route path="/agri-info" element={<AgriInfoPage />} />
            <Route
              path="/land-leasing"
              element={
                <ProtectedRoute
                  requireAuth={false}
                  disallowedRoles={BUYER_ROLES}
                >
                  <LandLeasingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/land-leasing/:id"
              element={
                <ProtectedRoute
                  requireAuth={false}
                  disallowedRoles={BUYER_ROLES}
                >
                  <LandDetailsPage />
                </ProtectedRoute>
              }
            />
            <Route path="/expert-support" element={<ExpertSupportPage />} />
            <Route
              path="/complaints"
              element={
                <ProtectedRoute>
                  <ComplaintsPage />
                </ProtectedRoute>
              }
            />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/account"
              element={
                <ProtectedRoute>
                  <AccountPage />
                </ProtectedRoute>
              }
            />

            {/* Farmer-only routes */}
            <Route
              path="/farmer/dashboard"
              element={
                <ProtectedRoute allowedRoles={['farmer']}>
                  <FarmerDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/farmer/profile"
              element={
                <ProtectedRoute allowedRoles={['farmer']}>
                  <FarmerProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/farmer/profile/edit"
              element={
                <ProtectedRoute allowedRoles={['farmer']}>
                  <EditFarmerProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/farmer/products"
              element={
                <ProtectedRoute allowedRoles={['farmer']}>
                  <MyProductsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/farmer/products/add"
              element={
                <ProtectedRoute allowedRoles={['farmer']}>
                  <AddProductPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/farmer/products/edit/:id"
              element={
                <ProtectedRoute allowedRoles={['farmer']}>
                  <EditProductPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/farmer/lease-requests"
              element={
                <ProtectedRoute allowedRoles={['farmer']}>
                  <FarmerLeaseRequestsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/farmer/queries"
              element={
                <ProtectedRoute allowedRoles={['farmer']}>
                  <FarmerQueriesPage />
                </ProtectedRoute>
              }
            />

            {/* Agricultural Expert route */}
            <Route
              path="/expert/dashboard"
              element={
                <ProtectedRoute allowedRoles={['expert']}>
                  <ExpertDashboardPage />
                </ProtectedRoute>
              }
            />

            {/* Administrator routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminUsersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/products"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminProductsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/lands"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminLandsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/orders"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminOrdersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/complaints"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminComplaintsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/expert-queries"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminExpertQueriesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/agri-info"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminAgriInfoPage />
                </ProtectedRoute>
              }
            />

            {/* Landowner-only routes */}
            <Route
              path="/landowner/dashboard"
              element={
                <ProtectedRoute allowedRoles={['landowner']}>
                  <LandownerDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/landowner/lands"
              element={
                <ProtectedRoute allowedRoles={['landowner']}>
                  <MyLandsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/landowner/lands/add"
              element={
                <ProtectedRoute allowedRoles={['landowner']}>
                  <AddLandPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/landowner/lands/edit/:id"
              element={
                <ProtectedRoute allowedRoles={['landowner']}>
                  <EditLandPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/landowner/lease-requests"
              element={
                <ProtectedRoute allowedRoles={['landowner']}>
                  <LandownerLeaseRequestsPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="*"
              element={
                <PlaceholderPage
                  title="Page Not Found"
                  description="The page you requested does not exist on AgriTech."
                  isNotFound
                />
              }
            />
          </Route>
        </Routes>
      </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
