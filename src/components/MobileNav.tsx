import React, { useEffect, useRef, useState } from 'react';
import {
  Edit3,
  LayoutTemplate,
  Eye,
  User,
  FileText,
  Settings,
} from 'lucide-react';
import { CustomSection } from '../types/resume';
import './MobileNav.css';

export type MobileViewTab = 'editor' | 'preview' | 'templates';

type NavItemId =
  | 'editor'
  | 'templates'
  | 'preview'
  | 'personal'
  | 'sections'
  | 'theme';

interface MobileNavProps {
  sections: CustomSection[];
  activeTab: string;
  mobileViewTab: MobileViewTab;
  onSelectTab: (tab: string) => void;
  onSelectMobileView: (view: MobileViewTab) => void;
  onOpenAddSectionModal: () => void;
}

interface NavOption {
  id: NavItemId;
  label: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}

const NAV_OPTIONS: NavOption[] = [
  { id: 'editor', label: 'Editor', icon: Edit3 },
  { id: 'templates', label: 'Templates', icon: LayoutTemplate },
  { id: 'preview', label: 'Live Preview', icon: Eye },
  { id: 'personal', label: 'Personal Info', icon: User },
  { id: 'sections', label: 'Resume Sections', icon: FileText },
  { id: 'theme', label: 'Layout & Typography', icon: Settings },
];

export const MobileNav: React.FC<MobileNavProps> = ({
  sections,
  activeTab,
  mobileViewTab,
  onSelectTab,
  onSelectMobileView,
  onOpenAddSectionModal,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Partial<Record<NavItemId, HTMLButtonElement | null>>>({});
  const [explicitSelection, setExplicitSelection] = useState<NavItemId | null>('editor');
  const editorClickPendingRef = useRef(false);

  const sortedSections = [...sections].sort((a, b) => a.order - b.order);
  const isSectionActive = sortedSections.some((sec) => sec.id === activeTab);

  // Sync explicit selection if external navigation (e.g., drawer or Next/Previous Section) changes the tab
  const prevExternalStateRef = useRef({ activeTab, mobileViewTab });
  useEffect(() => {
    const prev = prevExternalStateRef.current;
    if (prev.activeTab !== activeTab || prev.mobileViewTab !== mobileViewTab) {
      prevExternalStateRef.current = { activeTab, mobileViewTab };

      if (editorClickPendingRef.current) {
        editorClickPendingRef.current = false;
        setExplicitSelection('editor');
        return;
      }

      if (mobileViewTab === 'preview') {
        setExplicitSelection('preview');
      } else if (mobileViewTab === 'templates' || activeTab === 'templates') {
        setExplicitSelection('templates');
      } else if (activeTab === 'personal') {
        setExplicitSelection('personal');
      } else if (activeTab === 'theme') {
        setExplicitSelection('theme');
      } else if (isSectionActive) {
        setExplicitSelection('sections');
      }
    }
  }, [activeTab, mobileViewTab, isSectionActive]);

  const activeNavId: NavItemId = (() => {
    if (mobileViewTab === 'preview') return 'preview';
    if (mobileViewTab === 'templates' || activeTab === 'templates') return 'templates';
    if (explicitSelection === 'editor') return 'editor';
    if (activeTab === 'personal') return 'personal';
    if (activeTab === 'theme') return 'theme';
    if (isSectionActive) return 'sections';
    return 'editor';
  })();

  // Automatically scroll the active navigation item into view horizontally
  useEffect(() => {
    const container = scrollContainerRef.current;
    const activeButton = itemRefs.current[activeNavId];
    if (!container || !activeButton) return;

    const rafId = window.requestAnimationFrame(() => {
      const containerRect = container.getBoundingClientRect();
      const itemRect = activeButton.getBoundingClientRect();
      const targetScrollLeft =
        container.scrollLeft +
        (itemRect.left - containerRect.left) -
        (containerRect.width / 2 - itemRect.width / 2);

      if (typeof container.scrollTo === 'function') {
        container.scrollTo({
          left: Math.max(0, targetScrollLeft),
          behavior: 'smooth',
        });
      } else {
        container.scrollLeft = Math.max(0, targetScrollLeft);
      }
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [activeNavId]);

  const handleNavClick = (id: NavItemId) => {
    setExplicitSelection(id);

    switch (id) {
      case 'editor': {
        editorClickPendingRef.current = true;
        if (activeTab === 'templates') {
          if (sortedSections.length > 0) {
            onSelectTab(sortedSections[0].id);
          } else {
            onSelectTab('personal');
          }
        } else {
          onSelectMobileView('editor');
        }
        break;
      }
      case 'templates': {
        onSelectTab('templates');
        break;
      }
      case 'preview': {
        onSelectMobileView('preview');
        break;
      }
      case 'personal': {
        onSelectTab('personal');
        break;
      }
      case 'sections': {
        if (isSectionActive) {
          onSelectMobileView('editor');
        } else if (sortedSections.length > 0) {
          onSelectTab(sortedSections[0].id);
        } else {
          onSelectMobileView('editor');
          onOpenAddSectionModal();
        }
        break;
      }
      case 'theme': {
        onSelectTab('theme');
        break;
      }
    }
  };

  return (
    <nav className="rc-mobile-nav" aria-label="Mobile workspace navigation">
      <div
        ref={scrollContainerRef}
        className="rc-mobile-nav__scroll"
        role="tablist"
        aria-label="Resume sections and views"
      >
        {NAV_OPTIONS.map((option) => {
          const Icon = option.icon;
          const isActive = activeNavId === option.id;

          return (
            <button
              key={option.id}
              ref={(el) => {
                itemRefs.current[option.id] = el;
              }}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => handleNavClick(option.id)}
              className={`rc-mobile-nav__item ${
                isActive ? 'rc-mobile-nav__item--active' : ''
              }`.trim()}
            >
              <Icon className="rc-mobile-nav__icon" aria-hidden={true} />
              <span className="rc-mobile-nav__label">{option.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileNav;
