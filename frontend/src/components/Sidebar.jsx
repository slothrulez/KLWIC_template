import {
  LayoutDashboard,
  TrendingUp,
  Boxes,
  Users,
  FileBarChart2,
  LineChart,
  ScanSearch,
  Sparkles,
  Settings,
  X,
  BarChart3,
  Info,
} from 'lucide-react';

// Navigation links displayed in the dark navy sidebar
const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'detective', label: 'AI Business Detective', icon: ScanSearch, badge: 'NEW' },
  { id: 'sales', label: 'Sales Analytics', icon: TrendingUp },
  { id: 'inventory', label: 'Inventory', icon: Boxes },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'finance', label: 'Financial Reports', icon: FileBarChart2 },
  { id: 'forecast', label: 'Sales Forecast', icon: LineChart },
  { id: 'advisor', label: 'AI Business Advisor', icon: Sparkles, badge: 'AI' },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ activePage, onSelectPage, isOpen, onClose }) {
  return (
    <>
      {/* Dark backdrop shown on mobile when sidebar drawer is open */}
      <div
        className={`sidebar-overlay ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Main navigation">
        {/* Logo & Brand */}
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-mark" aria-hidden="true">
              <BarChart3 size={21} strokeWidth={2.4} />
            </div>
            <div className="brand-text">
              <span className="brand-name">VyapaarMitra AI</span>
              <span className="brand-tag">MSME Analytics Suite</span>
            </div>
          </div>

          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="sidebar-nav">
          <span className="nav-section-label">Workspace</span>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => {
                  onSelectPage(item.id);
                  onClose();
                }}
              >
                <Icon size={18} strokeWidth={isActive ? 2.2 : 1.9} />
                <span>{item.label}</span>
                {item.badge && <span className="nav-item-badge">{item.badge}</span>}
              </button>
            );
          })}
        </nav>

        {/* Clear Demo Mode Reminder */}
        <div className="sidebar-footer">
          <div className="sidebar-demo-box">
            <div className="sidebar-demo-title">
              <Info size={14} />
              <span>Preview / Demo Mode</span>
            </div>
            <p className="sidebar-demo-desc">
              Dashboard charts use DEMO DATA. Use AI Business Detective to analyze
              your own CSV or test the real engine on sample data.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
