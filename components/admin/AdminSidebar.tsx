
import React from 'react';
import { AdminPanelSection } from '../../types';
import { ADMIN_PANEL_SECTIONS, AdminPanelSectionConfig } from '../../constants';

interface AdminSidebarProps {
  activeSection: AdminPanelSection | 'dashboard';
  onSelectSection: (section: AdminPanelSection | 'dashboard', subSection?: string) => void;
  activeSubSection: string | null;
  onClose?: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

const AdminSidebar: React.FC<AdminSidebarProps> = ({ activeSection, onSelectSection, activeSubSection, onClose, isCollapsed, onToggleCollapse }) => {
  const [expandedSection, setExpandedSection] = React.useState<AdminPanelSection | null>(
    isCollapsed ? null : (ADMIN_PANEL_SECTIONS.find(s => s.subItems && s.id === activeSection)?.id as AdminPanelSection) || null
  );

  React.useEffect(() => {
    if (isCollapsed) {
      setExpandedSection(null);
    }
  }, [isCollapsed]);

  const handleSectionClick = (section: AdminPanelSectionConfig) => {
    if (isCollapsed) {
      onToggleCollapse?.();
      return;
    }

    if (section.subItems) {
      setExpandedSection(prev => (prev === section.id ? null : (section.id as AdminPanelSection)));
      // If expanding a section but not selecting a sub-item yet, we might want to default select the first one or just toggle view.
      // Current behavior: toggles expansion.
    } else {
      onSelectSection(section.id);
      onClose?.(); // Close mobile menu on final selection
    }
  };
  
  const handleSubItemClick = (sectionId: AdminPanelSection | 'dashboard', subId: string) => {
      onSelectSection(sectionId, subId);
      onClose?.(); // Close mobile menu on final selection
  }

  return (
    <div className="w-full bg-[var(--medium-bg)] border-r border-[var(--border-color)] flex flex-col p-3 h-full overflow-hidden">
      <div className={`flex items-center mb-6 h-8 ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
        {!isCollapsed && <h2 className="text-xl font-bold text-[var(--text-primary)] whitespace-nowrap animate-fadeIn">Admin Tools</h2>}
        {isCollapsed && <i className="fas fa-shield-alt text-2xl text-[var(--primary-color)]"></i>}
        {onClose && !isCollapsed && (
            <button
                onClick={onClose}
                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] p-2 rounded-full hover:bg-[var(--light-bg)] transition-colors text-lg md:hidden"
                aria-label="Close sidebar"
            >
                <i className="fas fa-times"></i>
            </button>
        )}
      </div>
      <nav className="flex-1 overflow-y-auto -mr-3 pr-3">
        <ul className="space-y-1">
          {ADMIN_PANEL_SECTIONS.map((section) => (
            <li key={section.id}>
              <button
                className={`w-full text-left p-3 rounded-md flex items-center justify-between gap-3 transition-colors text-sm ${
                  (activeSection === section.id && !section.subItems) || (activeSection === section.id && isCollapsed)
                    ? 'bg-[var(--primary-color)] text-white font-semibold'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--light-bg)] hover:text-[var(--text-primary)]'
                } ${activeSection === section.id && section.subItems && !isCollapsed ? 'text-[var(--primary-color)]' : ''} `}
                onClick={() => handleSectionClick(section)}
                title={isCollapsed ? section.label : ''}
                aria-current={activeSection === section.id && !section.subItems ? 'page' : undefined}
                aria-expanded={!isCollapsed && section.subItems ? expandedSection === section.id : undefined}
              >
                <div className={`flex items-center gap-3 ${isCollapsed ? 'w-full justify-center' : ''}`}>
                  <i className={`${section.icon} text-lg w-5 text-center`}></i>
                  {!isCollapsed && <span className="whitespace-nowrap">{section.label}</span>}
                </div>
                {!isCollapsed && section.subItems && (
                  <i className={`fas fa-chevron-right transition-transform text-xs ${expandedSection === section.id ? 'rotate-90' : ''}`}></i>
                )}
              </button>
              {!isCollapsed && section.subItems && expandedSection === section.id && (
                <ul className="pl-6 pt-1 space-y-1 animate-fadeIn">
                  {section.subItems.map(subItem => (
                    <li key={subItem.id}>
                      <button
                        className={`w-full text-left p-2 rounded-md flex items-center gap-3 transition-colors text-xs ${
                            activeSection === section.id && activeSubSection === subItem.id
                            ? 'text-[var(--primary-color)] font-semibold'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                        onClick={() => handleSubItemClick(section.id, subItem.id)}
                        aria-current={activeSection === section.id && activeSubSection === subItem.id ? 'page' : undefined}
                      >
                        <i className={`${subItem.icon} w-5 text-center`}></i>
                        {subItem.label}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </nav>
      
      {onToggleCollapse && (
        <div className="mt-auto pt-3 border-t border-[var(--light-bg)] -mx-3 px-3">
          <button
            onClick={onToggleCollapse}
            className="w-full text-left p-3 rounded-md flex items-center gap-3 transition-colors text-sm text-[var(--text-secondary)] hover:bg-[var(--light-bg)] hover:text-[var(--text-primary)]"
            title={isCollapsed ? 'Expand' : 'Collapse'}
          >
            <div className={`flex items-center gap-3 ${isCollapsed ? 'w-full justify-center' : ''}`}>
              <i className={`fas ${isCollapsed ? 'fa-angles-right' : 'fa-angles-left'} text-lg w-5 text-center`}></i>
              {!isCollapsed && <span className="whitespace-nowrap">Collapse</span>}
            </div>
          </button>
        </div>
      )}
    </div>
  );
};

export default AdminSidebar;
