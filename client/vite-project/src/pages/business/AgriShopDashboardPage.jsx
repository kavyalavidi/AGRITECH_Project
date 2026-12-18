import { Store } from 'lucide-react';
import BuyerDashboardView from '../../components/business/BuyerDashboardView';

/**
 * Agricultural Shop buyer dashboard showing account summary, real order stats, recent orders, and quick links.
 */
function AgriShopDashboardPage() {
  return (
    <BuyerDashboardView
      portalLabel="Agricultural Shop Buyer Portal"
      portalIcon={Store}
      welcomeSubtitle="Purchase farm produce directly from verified farmers, manage your cart, and track wholesale or retail orders."
      loadingLabel="Loading your Agricultural Shop Dashboard..."
      errorMessage="Unable to load your shop order statistics."
      primaryCtaLabel="Browse Marketplace"
      primaryCtaTo="/marketplace"
      totalOrdersSubtitle="All orders placed from your shop account"
      pendingOrdersSubtitle="Pending, confirmed, packed, or in transit"
      completedOrdersSubtitle="Delivered to your agricultural shop"
      marketplaceCardTitle="Marketplace"
      marketplaceCardTo="/marketplace"
      marketplaceCardDescription="Search crops, filter categories, and source from farmers."
      recentOrdersSubtitle="Latest agricultural orders placed by your shop"
      emptyOrdersDescription="Browse the marketplace to add farm produce to your cart and place your first order."
    />
  );
}

export default AgriShopDashboardPage;
