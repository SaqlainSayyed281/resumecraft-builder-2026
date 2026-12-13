import React, { useState } from 'react';
import {
  Edit3,
  LayoutTemplate,
  User,
  FileText,
  Settings,
  Plus,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import './Sidebar.css';

/**
 * @param {object} props
 * @param {string} [props.label]
 * @param {React.ReactNode} props.children
 */
export function SidebarNavGroup({ label, children }) {
  return (
    <div className="rc-sidebar__group">
      {label && <div className="rc-sidebar__group-label">{label}</div>}
      <div className="rc-sidebar__list">{children}</div>
    </div>
  );
}

/**
 * @param {object} props
 * @param {React.ComponentType<any>} [props.icon]
 * @param {string} props.label
 * @param {boolean} [props.isActive]
 * @param {boolean} [props.isContextActive]
 * @param {() => void} [props.onClick]
 */
export function SidebarNavItem({
  icon: Icon,
  label,
  isActive = false,
  isContextActive = false,
  onClick,
}) {
  const stateClass = isActive
    ? 'rc-nav-item--active'
    : isContextActive
      ? 'rc-nav-item--context'
      : '';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`rc-nav-item ${stateClass}`.trim()}
      aria-current={isActive ? 'page' : undefined}
    >
      {Icon && <Icon className="rc-nav-item__icon" aria-hidden="true" />}
      <span className="rc-nav-item__label">{label}</span>
    </button>
  );
}

/**
 * @param {object} props
 * @param {import('../types/resume').CustomSection[]} [props.sections]
 * @param {string} props.activeTab
 * @param {(tab: string) => void} [props.onSelectTab]
 * @param {(tab: string) => void} [props.setActiveTab]
 * @param {() => void} [props.onOpenAddSectionModal]
 * @param {string} [props.className]
 */
export function Sidebar({
  sections = [],
  activeTab,
  onSelectTab,
  setActiveTab,
  onOpenAddSectionModal,
  className = '',
}) {
  const [isSectionsOpen, setIsSectionsOpen] = useState(true);

  const handleSelectTab = onSelectTab || setActiveTab;
  const sortedSections = [...sections].sort((a, b) => a.order - b.order);

  const isSectionTabActive = sortedSections.some((sec) => sec.id === activeTab);
  const isBuildContextActive = activeTab === 'personal' || isSectionTabActive;
  const isBuildActive = activeTab === 'editor';

  const handleBuildResumeClick = () => {
    if (!handleSelectTab) return;
    if (sortedSections.length > 0) {
      handleSelectTab(sortedSections[0].id);
    } else {
      handleSelectTab('personal');
    }
  };

  return (
    <aside
      className={`rc-sidebar ${className}`.trim()}
      aria-label="Resume navigation"
    >
      <nav className="rc-sidebar__scroll">
        <SidebarNavGroup label="General">
          <SidebarNavItem
            icon={Edit3}
            label="Build Resume"
            isActive={isBuildActive}
            isContextActive={!isBuildActive && isBuildContextActive}
            onClick={handleBuildResumeClick}
          />
          <SidebarNavItem
            icon={LayoutTemplate}
            label="Templates"
            isActive={activeTab === 'templates'}
            onClick={() => handleSelectTab?.('templates')}
          />
        </SidebarNavGroup>

        <SidebarNavGroup label="Resume Setup">
          <SidebarNavItem
            icon={User}
            label="Personal Info"
            isActive={activeTab === 'personal'}
            onClick={() => handleSelectTab?.('personal')}
          />

          <div className="rc-sections-group">
            <button
              type="button"
              onClick={() => setIsSectionsOpen((prev) => !prev)}
              className={`rc-nav-item rc-sections-trigger ${
                !isSectionsOpen && isSectionTabActive ? 'rc-nav-item--context' : ''
              }`.trim()}
              aria-expanded={isSectionsOpen}
            >
              <span className="rc-sections-trigger__left">
                <FileText className="rc-nav-item__icon" aria-hidden="true" />
                <span className="rc-nav-item__label">Resume Sections</span>
              </span>
              {isSectionsOpen ? (
                <ChevronUp className="rc-sections-trigger__chevron" aria-hidden="true" />
              ) : (
                <ChevronDown className="rc-sections-trigger__chevron" aria-hidden="true" />
              )}
            </button>

            {isSectionsOpen && (
              <div className="rc-sections-list">
                {sortedSections.map((sec) => {
                  const isActive = activeTab === sec.id;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => handleSelectTab?.(sec.id)}
                      className={`rc-section-link ${isActive ? 'rc-section-link--active' : ''}`.trim()}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <span className="rc-section-link__dot" aria-hidden="true" />
                      <span className="rc-section-link__label">
                        {sec.title || 'Untitled Section'}
                      </span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={onOpenAddSectionModal}
                  className="rc-add-section-btn"
                >
                  <Plus className="rc-add-section-btn__icon" aria-hidden="true" />
                  <span>Add Section</span>
                </button>
              </div>
            )}
          </div>
        </SidebarNavGroup>

        <SidebarNavGroup label="Settings">
          <SidebarNavItem
            icon={Settings}
            label="Layout & Typography"
            isActive={activeTab === 'theme'}
            onClick={() => handleSelectTab?.('theme')}
          />
        </SidebarNavGroup>
      </nav>
    </aside>
  );
}

export default Sidebar;
