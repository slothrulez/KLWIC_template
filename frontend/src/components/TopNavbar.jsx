import { useEffect, useRef, useState } from 'react';
import {
  Menu,
  Search,
  Bell,
  Store,
  ChevronDown,
  X,
  FlaskConical,
  Settings,
  User,
  Sparkles,
} from 'lucide-react';
import { BUSINESS_CATEGORIES } from '../data/demoData';

export default function TopNavbar({
  title,
  subtitle,
  selectedCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  notifications,
  onOpenMenu,
  onNavigate,
}) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  // Close popovers when clicking outside
  useEffect(() => {
    function handleOutsideClick(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  return (
    <header className="top-navbar">
      {/* Left: Hamburger (mobile) + Page Title */}
      <div className="navbar-left">
        <button
          type="button"
          className="menu-toggle-btn"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <div className="navbar-title-wrap">
          <div className="navbar-title-row">
            <h1 className="navbar-title">{title}</h1>
            <span className="demo-pill" title="All numbers shown are fictional demo data">
              <FlaskConical size={11} />
              Demo Data
            </span>
          </div>
          <p className="navbar-subtitle">{subtitle}</p>
        </div>
      </div>

      {/* Right: Business Category Selector + Search + Notifications + Profile */}
      <div className="navbar-right">
        <div className="category-select-wrap">
          <Store size={15} className="category-select-icon" />
          <select
            className="category-select"
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
            aria-label="Select business category"
          >
            {BUSINESS_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <ChevronDown size={14} className="category-chevron" />
        </div>

        <div className="search-wrap">
          <Search size={15} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search orders, items..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search dashboard records"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Notifications Popover */}
        <div className="popover-anchor" ref={notifRef}>
          <button
            type="button"
            className="icon-btn"
            onClick={() => {
              setShowNotifications((prev) => !prev);
              setShowProfileMenu(false);
            }}
            aria-label="Notifications"
          >
            <Bell size={18} />
            {notifications.length > 0 && <span className="notif-dot" />}
          </button>

          {showNotifications && (
            <div className="dropdown-panel" role="menu">
              <div className="dropdown-header">
                <span>Alerts ({notifications.length})</span>
                <span className="demo-pill">Demo</span>
              </div>
              <div className="dropdown-list">
                {notifications.map((item) => (
                  <div key={item.id} className="dropdown-notif-item">
                    <span className={`notif-indicator ${item.type}`} />
                    <div>
                      <div className="cell-strong">{item.title}</div>
                      <div style={{ color: '#64748b', marginTop: 2 }}>
                        {item.detail}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Dropdown */}
        <div className="popover-anchor" ref={profileRef}>
          <button
            type="button"
            className="profile-btn"
            onClick={() => {
              setShowProfileMenu((prev) => !prev);
              setShowNotifications(false);
            }}
            aria-label="User profile menu"
          >
            <div className="avatar">VS</div>
            <div className="profile-meta">
              <span className="profile-name">Vipin Sharma</span>
              <span className="profile-role">Owner (Demo)</span>
            </div>
            <ChevronDown size={14} style={{ color: '#64748b' }} />
          </button>

          {showProfileMenu && (
            <div className="dropdown-panel narrow" role="menu">
              <div className="dropdown-header">
                <span>Demo Account</span>
              </div>
              <button
                type="button"
                className="dropdown-menu-btn"
                onClick={() => {
                  onNavigate('overview');
                  setShowProfileMenu(false);
                }}
              >
                <User size={15} />
                <span>Business Overview</span>
              </button>
              <button
                type="button"
                className="dropdown-menu-btn"
                onClick={() => {
                  onNavigate('advisor');
                  setShowProfileMenu(false);
                }}
              >
                <Sparkles size={15} />
                <span>AI Business Advisor</span>
              </button>
              <button
                type="button"
                className="dropdown-menu-btn"
                onClick={() => {
                  onNavigate('settings');
                  setShowProfileMenu(false);
                }}
              >
                <Settings size={15} />
                <span>Settings</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

