import { useEffect, useRef, useState } from 'react';
import './App.css';
import Sidebar from './components/Sidebar';
import TopNavbar from './components/TopNavbar';
import LoadingSkeleton from './components/LoadingSkeleton';
import OverviewPage from './components/pages/OverviewPage';
import BusinessDetectivePage from './components/pages/BusinessDetectivePage';
import SalesAnalyticsPage from './components/pages/SalesAnalyticsPage';
import InventoryPage from './components/pages/InventoryPage';
import CustomersPage from './components/pages/CustomersPage';
import FinancialReportsPage from './components/pages/FinancialReportsPage';
import SalesForecastPage from './components/pages/SalesForecastPage';
import AiAdvisorPage from './components/pages/AiAdvisorPage';
import SettingsPage from './components/pages/SettingsPage';
import { DEMO_BUSINESS_DATA } from './data/demoData';

// Titles and subtitles shown in the top navbar for each sidebar page
const PAGE_META = {
  overview: {
    title: 'VyapaarMitra AI Dashboard',
    subtitle: 'Executive summary of revenue, expenses, inventory, and AI insights',
  },
  detective: {
    title: 'AI Business Detective',
    subtitle: 'Investigate CSV data to uncover hidden cross-metric problems & evidence',
  },
  sales: {
    title: 'Sales Analytics',
    subtitle: 'Track order trends, top products, and sales channel contribution',
  },
  inventory: {
    title: 'Inventory',
    subtitle: 'Monitor stock health, reorder levels, and flagged items',
  },
  customers: {
    title: 'Customers',
    subtitle: 'Review customer segments, top accounts, and retention trends',
  },
  finance: {
    title: 'Financial Reports',
    subtitle: 'Profit & loss snapshot, expense breakdown, and report templates',
  },
  forecast: {
    title: 'Sales Forecast',
    subtitle: 'Placeholder 3-month revenue projection (ML models pending)',
  },
  advisor: {
    title: 'AI Business Advisor',
    subtitle: 'Interactive demo assistant answering questions about sample data',
  },
  settings: {
    title: 'Settings',
    subtitle: 'Workspace profile, notification toggles, and demo mode options',
  },
};

export default function App() {
  const [activePage, setActivePage] = useState('overview');
  const [selectedCategory, setSelectedCategory] = useState('Grocery');
  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const timerRef = useRef(null);

  const currentData = DEMO_BUSINESS_DATA[selectedCategory];
  const currentMeta = PAGE_META[activePage] || PAGE_META.overview;

  // Brief shimmer loading state when switching pages or business categories
  function triggerLoadingTransition(updateFn) {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsLoading(true);
    updateFn();
    timerRef.current = setTimeout(() => {
      setIsLoading(false);
    }, 260);
  }

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  function handleSelectPage(pageId) {
    if (pageId === activePage) return;
    triggerLoadingTransition(() => setActivePage(pageId));
  }

  function handleCategoryChange(category) {
    if (category === selectedCategory) return;
    triggerLoadingTransition(() => {
      setSelectedCategory(category);
      setSearchQuery('');
    });
  }

  function renderPage() {
    if (isLoading) {
      return <LoadingSkeleton />;
    }

    switch (activePage) {
      case 'overview':
        return (
          <OverviewPage
            data={currentData}
            category={selectedCategory}
            searchQuery={searchQuery}
            onNavigate={handleSelectPage}
          />
        );
      case 'detective':
        return (
          <BusinessDetectivePage
            key={selectedCategory}
            category={selectedCategory}
            storeName={currentData.storeName}
          />
        );
      case 'sales':
        return <SalesAnalyticsPage data={currentData} category={selectedCategory} />;
      case 'inventory':
        return (
          <InventoryPage
            data={currentData}
            category={selectedCategory}
            searchQuery={searchQuery}
          />
        );
      case 'customers':
        return (
          <CustomersPage
            data={currentData}
            category={selectedCategory}
            searchQuery={searchQuery}
          />
        );
      case 'finance':
        return <FinancialReportsPage data={currentData} category={selectedCategory} />;
      case 'forecast':
        return <SalesForecastPage data={currentData} category={selectedCategory} />;
      case 'advisor':
        return (
          <AiAdvisorPage
            key={selectedCategory}
            data={currentData}
            category={selectedCategory}
          />
        );
      case 'settings':
        return (
          <SettingsPage
            selectedCategory={selectedCategory}
            onCategoryChange={handleCategoryChange}
          />
        );
      default:
        return (
          <OverviewPage
            data={currentData}
            category={selectedCategory}
            searchQuery={searchQuery}
            onNavigate={handleSelectPage}
          />
        );
    }
  }

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onSelectPage={handleSelectPage}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="main-area">
        <TopNavbar
          title={currentMeta.title}
          subtitle={`${selectedCategory} · ${currentMeta.subtitle}`}
          selectedCategory={selectedCategory}
          onCategoryChange={handleCategoryChange}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          notifications={currentData.notifications}
          onOpenMenu={() => setSidebarOpen(true)}
          onNavigate={handleSelectPage}
        />

        <main className="page-content">{renderPage()}</main>
      </div>
    </div>
  );
}
