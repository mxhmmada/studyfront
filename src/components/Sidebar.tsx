import { useState } from 'react';
import { Search, Settings, Trash2, Plus, PanelLeft, Sparkles, FileText, ChevronRight } from 'lucide-react';
import { Page } from '@/types/models';
import { Workspace, UserAccount, defaultWorkspaces, defaultAccount } from '@/types/workspace';
import { PageTree } from './PageTree';
import { WorkspaceSelector } from './WorkspaceSelector';
import { ProfilePopover } from './ProfilePopover';
import { cn } from '@/lib/utils';

type SidebarSection = 'notes' | 'ai';

interface SidebarProps {
  pages: Page[];
  selectedPageId: string | null;
  onSelectPage: (id: string) => void;
  onAddPage: (parentId?: string) => void;
  onDeletePage: (id: string) => void;
  onMovePage: (pageId: string, targetParentId: string | null) => void;
  isCollapsed: boolean;
  onToggleCollapsed: () => void;
  onOpenSearch: () => void;
  onOpenSettings: () => void;
  activeSection: SidebarSection;
  onChangeSection: (section: SidebarSection) => void;
}

export function Sidebar({
  pages,
  selectedPageId,
  onSelectPage,
  onAddPage,
  onDeletePage,
  onMovePage,
  isCollapsed,
  onToggleCollapsed,
  onOpenSearch,
  onOpenSettings,
  activeSection,
  onChangeSection,
}: SidebarProps) {
  const [workspaces] = useState<Workspace[]>(defaultWorkspaces);
  const [currentWorkspace, setCurrentWorkspace] = useState<Workspace>(defaultWorkspaces[0]);
  const [accounts] = useState<UserAccount[]>([defaultAccount]);
  const [currentAccount, setCurrentAccount] = useState<UserAccount>(defaultAccount);

  const handleAddAccount = () => {
    // Placeholder for add account functionality
    console.log('Add account clicked');
  };

  if (isCollapsed) {
    return (
      <div className={cn(
        "w-12 h-screen bg-sidebar border-r border-sidebar-border flex flex-col items-center py-3 gap-2",
        "transition-all duration-200 ease-in-out"
      )}>
        <button
          onClick={onToggleCollapsed}
          className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-notion-hover transition-colors"
          title="Expand sidebar"
        >
          <PanelLeft className="w-4 h-4 text-notion-icon" />
        </button>
      </div>
    );
  }

  return (
    <div className={cn(
      "w-60 h-screen bg-sidebar border-r border-sidebar-border flex flex-col custom-scrollbar overflow-hidden",
      "transition-all duration-200 ease-in-out"
    )}>
      {/* Workspace Selector */}
      <div className="px-2 pt-2">
        <WorkspaceSelector
          workspaces={workspaces}
          currentWorkspace={currentWorkspace}
          onSelectWorkspace={setCurrentWorkspace}
        />
      </div>

      {/* Collapse Button */}
      <div className="px-2 py-1 flex justify-end">
        <button
          onClick={onToggleCollapsed}
          className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-notion-hover transition-colors"
          title="Collapse sidebar"
        >
          <PanelLeft className="w-4 h-4 text-notion-icon" />
        </button>
      </div>

      {/* Notes Section */}
      <div className="px-2">
        <button
          onClick={() => onChangeSection('notes')}
          className={cn(
            "sidebar-item w-full",
            activeSection === 'notes' && "sidebar-item-active"
          )}
        >
          <FileText className="w-4 h-4 text-notion-icon" />
          <div className="flex-1 text-left">
            <span className="block">Notes</span>
            <span className="text-xs text-muted-foreground">Organize your notes</span>
          </div>
        </button>
      </div>

      {/* Divider */}
      <div className="mx-3 my-2 border-t border-notion-divider" />

      {/* Search */}
      <div className="px-2">
        <button onClick={onOpenSearch} className="sidebar-item w-full justify-between">
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-notion-icon" />
            <span>Search</span>
          </div>
          <span className="text-xs text-muted-foreground">Ctrl+K</span>
        </button>
      </div>

      {/* Divider */}
      <div className="mx-3 my-2 border-t border-notion-divider" />

      {/* Studyfront AI */}
      <div className="px-2">
        <button
          onClick={() => onChangeSection('ai')}
          className={cn(
            "sidebar-item w-full",
            activeSection === 'ai' && "sidebar-item-active"
          )}
        >
          <Sparkles className="w-4 h-4 text-notion-icon" />
          <span>Studyfront AI</span>
        </button>
      </div>

      {/* Divider */}
      <div className="mx-3 my-2 border-t border-notion-divider" />

      {/* Notes List (Contextual - only when Notes section is active) */}
      {activeSection === 'notes' && (
        <>
          {/* Pages Section Header */}
          <div className="flex items-center justify-between px-3 py-1.5">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Pages
            </span>
          </div>

          {/* Pages Tree */}
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            <PageTree
              pages={pages}
              selectedPageId={selectedPageId}
              onSelect={onSelectPage}
              onAddPage={onAddPage}
              onDelete={onDeletePage}
              onMovePage={onMovePage}
            />
          </div>

          {/* New Page Button */}
          <div className="px-2 py-2">
            <button
              onClick={() => onAddPage()}
              className="sidebar-item w-full"
            >
              <Plus className="w-4 h-4 text-notion-icon" />
              <span>New page</span>
            </button>
          </div>
        </>
      )}

      {/* Spacer when AI section is active */}
      {activeSection === 'ai' && <div className="flex-1" />}

      {/* Divider */}
      <div className="mx-3 my-2 border-t border-notion-divider" />

      {/* Utility Section */}
      <div className="px-2 space-y-0.5">
        <button onClick={onOpenSettings} className="sidebar-item w-full">
          <Settings className="w-4 h-4 text-notion-icon" />
          <span>Settings</span>
        </button>
        <button className="sidebar-item w-full">
          <Trash2 className="w-4 h-4 text-notion-icon" />
          <span>Trash</span>
        </button>
      </div>

      {/* Divider */}
      <div className="mx-3 my-2 border-t border-notion-divider" />

      {/* Profile Section */}
      <div className="px-2 pb-2">
        <ProfilePopover
          accounts={accounts}
          currentAccount={currentAccount}
          onSelectAccount={setCurrentAccount}
          onAddAccount={handleAddAccount}
        />
      </div>
    </div>
  );
}
