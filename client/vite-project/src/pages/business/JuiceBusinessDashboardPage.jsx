import { Citrus } from 'lucide-react';
import BuyerDashboardView from '../../components/business/BuyerDashboardView';

/**
 * Juice Business buyer dashboard showing account summary, real order stats, recent orders, and quick links.
 */
function JuiceBusinessDashboardPage() {
  return (
    <BuyerDashboardView
      portalLabel="Juice Business Buyer Portal"
      portalIcon={Citrus}
      welcomeSubtitle="Source fresh fruits and agricultural produce directly from verified farmers, manage your cart, and track your procurement orders."
      loadingLabel="Loading your Juice Business Dashboard..."
      errorMessage="Unable to load your juice business order statistics."
      primaryCtaLabel="Browse Fruits"
      primaryCtaTo="/marketplace?category=Fruits"
      secondaryProduceCta={{ label: 'All Produce', to: '/marketplace' }}
      totalOrdersSubtitle="All orders placed from your juice business account"
      pendingOrdersSubtitle="Pending, confirmed, packed, or in transit"
      completedOrdersSubtitle="Delivered to your juice business"
      marketplaceCardTitle="Fruits & Produce"
      marketplaceCardTo="/marketplace?category=Fruits"
      marketplaceCardDescription="Browse fresh fruits or explore all farmer produce categories."
      recentOrdersSubtitle="Latest fruit and agricultural produce orders placed by your business"
      emptyOrdersDescription="Browse fruits and farm produce in the marketplace to add items to your cart and place your first order."
    />
  );
}

export default JuiceBusinessDashboardPage;
