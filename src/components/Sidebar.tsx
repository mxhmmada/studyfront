import { useState, useEffect } from 'react';
import { Search, Settings, Trash2, Plus, PanelLeft, Sparkles, FileText, BookOpen } from 'lucide-react';
import { Page, TrashedPage } from '@/types/models';
import { Workspace, UserAccount, defaultWorkspaces, defaultAccount } from '@/types/workspace';
import { loadWorkspaces, saveWorkspaces, loadCurrentWorkspaceId, saveCurrentWorkspaceId } from '@/utils/storage';
import { PageTree } from './PageTree';
import { WorkspaceSelector } from './WorkspaceSelector';
import { ProfilePopover } from './ProfilePopover';
import { cn } from '@/lib/utils';

type SidebarSection = 'notes' | 'ai';

interface SidebarProps {
  pages: Page[];
  trashedPages: TrashedPage[];
  selectedPageId: string | null;
  onSelectPage: (id: string) => void;
  onAddPage: (parentId?: string) => void;
  onDeletePage: (id: string) => void;
  onMovePage: (pageId: string, targetParentId: string | null) => void;
  isCollapsed: boolean;
  onToggleCollapsed: () => void;
  onOpenSearch: () => void;
  onOpenSettings: () => void;
  onOpenTrash: () => void;
  activeSection: SidebarSection;
  onChangeSection: (section: SidebarSection) => void;
  currentWorkspaceId: string;
  onWorkspaceChange: (workspaceId: string) => void;
}

export function Sidebar({
  pages,
  trashedPages,
  selectedPageId,
  onSelectPage,
  onAddPage,
  onDeletePage,
  onMovePage,
  isCollapsed,
  onToggleCollapsed,
  onOpenSearch,
  onOpenSettings,
  onOpenTrash,
  activeSection,
  onChangeSection,
  currentWorkspaceId,
  onWorkspaceChange,
}: SidebarProps) {
  const [workspaces, setWorkspaces] = useState<Workspace[]>(() => {
    const stored = loadWorkspaces();
    return stored || defaultWorkspaces;
  });
  const [currentWorkspace, setCurrentWorkspace] = useState<Workspace>(() => {
    const stored = loadWorkspaces() || defaultWorkspaces;
    const savedId = loadCurrentWorkspaceId();
    return stored.find(w => w.id === savedId) || stored[0];
  });
  const [accounts] = useState<UserAccount[]>([defaultAccount]);
  const [currentAccount, setCurrentAccount] = useState<UserAccount>(defaultAccount);

  // Save workspaces when they change
  useEffect(() => {
    saveWorkspaces(workspaces);
  }, [workspaces]);

  // Notify parent when workspace changes
  useEffect(() => {
    saveCurrentWorkspaceId(currentWorkspace.id);
    onWorkspaceChange(currentWorkspace.id);
  }, [currentWorkspace.id, onWorkspaceChange]);

  const handleSelectWorkspace = (workspace: Workspace) => {
    setCurrentWorkspace(workspace);
  };

  const handleAddWorkspace = (workspace: Workspace) => {
    setWorkspaces(prev => [...prev, workspace]);
    setCurrentWorkspace(workspace);
  };

  const handleAddAccount = () => {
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
      {/* Header: Toggle Button + Logo */}
      <div className="flex items-center gap-2 px-3 py-3 border-b border-sidebar-border">
        <button
          onClick={onToggleCollapsed}
          className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-notion-hover transition-colors flex-shrink-0"
          title="Collapse sidebar"
        >
          <PanelLeft className="w-4 h-4 text-notion-icon" />
        </button>
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <BookOpen className="w-5 h-5 text-primary flex-shrink-0" />
          <span className="font-semibold text-foreground truncate">Study Front</span>
        </div>
      </div>

      {/* Workspace Selector */}
      <div className="px-2 pt-2">
        <WorkspaceSelector
          workspaces={workspaces}
          currentWorkspace={currentWorkspace}
          onSelectWorkspace={handleSelectWorkspace}
          onAddWorkspace={handleAddWorkspace}
        />
      </div>

      {/* Notes Section */}
      <div className="px-2 mt-2">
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

      {/* Notes List - ALWAYS visible (not dependent on activeSection) */}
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

      {/* Divider */}
      <div className="mx-3 my-2 border-t border-notion-divider" />

      {/* Utility Section */}
      <div className="px-2 space-y-0.5">
        <button onClick={onOpenSettings} className="sidebar-item w-full">
          <Settings className="w-4 h-4 text-notion-icon" />
          <span>Settings</span>
        </button>
        <button onClick={onOpenTrash} className="sidebar-item w-full justify-between">
          <div className="flex items-center gap-2">
            <Trash2 className="w-4 h-4 text-notion-icon" />
            <span>Trash</span>
          </div>
          {trashedPages.length > 0 && (
            <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
              {trashedPages.length}
            </span>
          )}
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
