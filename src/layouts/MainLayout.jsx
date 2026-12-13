import React, { useState } from 'react';
import { Menu, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import Sidebar from '../components/Sidebar.jsx';
import './MainLayout.css';

/**
 * @param {object} props
 * @param {import('../types/resume').CustomSection[]} [props.sections]
 * @param {string} props.activeTab
 * @param {(tab: string) => void} props.onSelectTab
 * @param {() => void} props.onOpenAddSectionModal
 * @param {React.ReactNode} [props.header]
 * @param {React.ReactNode} [props.responsiveToolbar]
 * @param {React.ReactNode} props.children
 */
export function MainLayout({
  sections = [],
  activeTab,
  onSelectTab,
  onOpenAddSectionModal,
  header,
  responsiveToolbar,
  children,
}) {
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isTabletSidebarCollapsed, setIsTabletSidebarCollapsed] = useState(false);

  const handleSelectTab = (tab) => {
    onSelectTab?.(tab);
    setIsMobileDrawerOpen(false);
  };

  const handleAddSection = () => {
    setIsMobileDrawerOpen(false);
    onOpenAddSectionModal?.();
  };

  const sidebarClasses = [
    'rc-main-layout__sidebar',
    isMobileDrawerOpen ? 'rc-main-layout__sidebar--open' : '',
    isTabletSidebarCollapsed ? 'rc-main-layout__sidebar--collapsed' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="rc-main-layout">
      {isMobileDrawerOpen && (
        <div
          className="rc-main-layout__backdrop"
          onClick={() => setIsMobileDrawerOpen(false)}
          aria-hidden="true"
        />
      )}

      <div className={sidebarClasses}>
        <div className="rc-main-layout__drawer-header">
          <span className="rc-main-layout__drawer-title">Navigation</span>
          <button
            type="button"
            onClick={() => setIsMobileDrawerOpen(false)}
            className="rc-main-layout__drawer-close"
            aria-label="Close navigation drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <Sidebar
          sections={sections}
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          onOpenAddSectionModal={handleAddSection}
        />
      </div>

      <div className="rc-main-layout__content">
        <div className="rc-main-layout__sticky-top">
          {header && <div className="rc-main-layout__header-slot">{header}</div>}

          <div className="rc-main-layout__responsive-bar">
            <button
              type="button"
              onClick={() => setIsMobileDrawerOpen((prev) => !prev)}
              className="rc-main-layout__menu-btn rc-main-layout__menu-btn--mobile"
              aria-label="Open navigation menu"
              aria-expanded={isMobileDrawerOpen}
            >
              <Menu className="w-4 h-4" />
              <span>Menu</span>
            </button>

            <button
              type="button"
              onClick={() => setIsTabletSidebarCollapsed((prev) => !prev)}
              className="rc-main-layout__menu-btn rc-main-layout__menu-btn--tablet"
              aria-label={isTabletSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!isTabletSidebarCollapsed}
            >
              {isTabletSidebarCollapsed ? (
                <>
                  <PanelLeftOpen className="w-4 h-4" />
                  <span>Show Sidebar</span>
                </>
              ) : (
                <>
                  <PanelLeftClose className="w-4 h-4" />
                  <span>Hide Sidebar</span>
                </>
              )}
            </button>

            {responsiveToolbar}
          </div>
        </div>

        <div className="rc-main-layout__body">{children}</div>
      </div>
    </div>
  );
}

export default MainLayout;
