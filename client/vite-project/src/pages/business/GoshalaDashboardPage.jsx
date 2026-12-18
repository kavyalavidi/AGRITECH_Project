import { Wheat } from 'lucide-react';
import BuyerDashboardView from '../../components/business/BuyerDashboardView';

/**
 * Goshala buyer dashboard showing account summary, real order stats, recent orders, and quick links.
 */
function GoshalaDashboardPage() {
  return (
    <BuyerDashboardView
      portalLabel="Goshala Buyer Portal"
      portalIcon={Wheat}
      welcomeSubtitle="Procure green fodder, maize, grains, and cattle-feed produce directly from verified farmers, manage your cart, and track deliveries."
      loadingLabel="Loading your Goshala Dashboard..."
      errorMessage="Unable to load your goshala order statistics."
      primaryCtaLabel="Browse Grains & Feed"
      primaryCtaTo="/marketplace?category=Grains"
      secondaryProduceCta={{ label: 'All Produce', to: '/marketplace' }}
      totalOrdersSubtitle="All orders placed from your goshala account"
      pendingOrdersSubtitle="Pending, confirmed, packed, or in transit"
      completedOrdersSubtitle="Delivered to your goshala"
      marketplaceCardTitle="Grains & Cattle Feed"
      marketplaceCardTo="/marketplace?category=Grains"
      marketplaceCardDescription="Browse grains, maize, green fodder, and cattle-feed produce from farmers."
      recentOrdersSubtitle="Latest feed and agricultural produce orders placed by your goshala"
      emptyOrdersDescription="Browse grains, fodder, maize, and cattle-feed produce in the marketplace to add items to your cart and place your first order."
    />
  );
}

export default GoshalaDashboardPage;
