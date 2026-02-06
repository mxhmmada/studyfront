import { useState } from 'react';
import { Search, Settings, Trash2, Plus, PanelLeft, Sparkles, FileText, BookOpen } from 'lucide-react';
import { Page } from '@/types/models';
import { DbWorkspace } from '@/hooks/useWorkspaces';
import { Profile } from '@/hooks/useAuth';
import { SidebarSection } from '@/types/tabs';
import { PageTree } from './PageTree';
import { WorkspaceSelector } from './WorkspaceSelector';
import { cn } from '@/lib/utils';

interface SidebarProps {
  pages: Page[];
  trashedPages: Page[];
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
  workspaces: DbWorkspace[];
  currentWorkspace: DbWorkspace | null;
  onSelectWorkspace: (workspaceId: string) => void;
  onAddWorkspace: (name: string, type: string, icon?: string, institutionIcon?: string) => void;
  profile: Profile | null;
  onSignOut: () => void;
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
  workspaces,
  currentWorkspace,
  onSelectWorkspace,
  onAddWorkspace,
  profile,
  onSignOut,
}: SidebarProps) {
  if (isCollapsed) {
    return (
      <div className={cn(
        "w-12 h-full bg-sidebar border-r border-sidebar-border flex flex-col items-center py-3 gap-2",
        "transition-all duration-200 ease-in-out"
      )}>
        <button onClick={onToggleCollapsed} className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-[hsl(var(--notion-hover))] transition-colors" title="Expand sidebar">
          <PanelLeft className="w-4 h-4 text-[hsl(var(--notion-icon))]" />
        </button>
      </div>
    );
  }

  return (
    <div className={cn(
      "w-60 h-full bg-sidebar border-r border-sidebar-border flex flex-col custom-scrollbar overflow-hidden",
      "transition-all duration-200 ease-in-out"
    )}>
      {/* Header */}
      <div className="flex items-center gap-2 px-3 py-3 border-b border-sidebar-border">
        <button onClick={onToggleCollapsed} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-[hsl(var(--notion-hover))] transition-colors flex-shrink-0" title="Collapse sidebar">
          <PanelLeft className="w-4 h-4 text-[hsl(var(--notion-icon))]" />
        </button>
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <BookOpen className="w-5 h-5 text-primary flex-shrink-0" />
          <span className="font-semibold text-foreground truncate font-serif">Study Front</span>
        </div>
      </div>

      {/* Workspace Selector */}
      <div className="px-2 pt-2">
        <WorkspaceSelector
          workspaces={workspaces}
          currentWorkspace={currentWorkspace}
          onSelectWorkspace={onSelectWorkspace}
          onAddWorkspace={onAddWorkspace}
        />
      </div>

      {/* Notes Section */}
      <div className="px-2 mt-2">
        <button
          onClick={() => onChangeSection('notes')}
          className={cn("sidebar-item w-full", activeSection === 'notes' && "sidebar-item-active")}
        >
          <FileText className="w-4 h-4 text-[hsl(var(--notion-icon))]" />
          <div className="flex-1 text-left">
            <span className="block">Notes</span>
            <span className="text-xs text-muted-foreground">Organize your notes</span>
          </div>
        </button>
      </div>

      <div className="mx-3 my-2 border-t border-[hsl(var(--notion-divider))]" />

      {/* Search */}
      <div className="px-2">
        <button onClick={onOpenSearch} className="sidebar-item w-full justify-between">
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-[hsl(var(--notion-icon))]" />
            <span>Search</span>
          </div>
          <span className="text-xs text-muted-foreground">Ctrl+K</span>
        </button>
      </div>

      <div className="mx-3 my-2 border-t border-[hsl(var(--notion-divider))]" />

      {/* Studyfront AI */}
      <div className="px-2">
        <button
          onClick={() => onChangeSection('ai')}
          className={cn("sidebar-item w-full", activeSection === 'ai' && "sidebar-item-active")}
        >
          <Sparkles className="w-4 h-4 text-[hsl(var(--notion-icon))]" />
          <span>Studyfront AI</span>
        </button>
      </div>

      <div className="mx-3 my-2 border-t border-[hsl(var(--notion-divider))]" />

      {/* Pages Section - Always visible */}
      <div className="flex items-center justify-between px-3 py-1.5">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Pages</span>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <PageTree pages={pages} selectedPageId={selectedPageId} onSelect={onSelectPage} onAddPage={onAddPage} onDelete={onDeletePage} onMovePage={onMovePage} />
      </div>

      <div className="px-2 py-2">
        <button onClick={() => onAddPage()} className="sidebar-item w-full">
          <Plus className="w-4 h-4 text-[hsl(var(--notion-icon))]" />
          <span>New page</span>
        </button>
      </div>

      <div className="mx-3 my-2 border-t border-[hsl(var(--notion-divider))]" />

      {/* Utility Section */}
      <div className="px-2 space-y-0.5">
        <button onClick={onOpenSettings} className="sidebar-item w-full">
          <Settings className="w-4 h-4 text-[hsl(var(--notion-icon))]" />
          <span>Settings</span>
        </button>
        <button onClick={onOpenTrash} className="sidebar-item w-full justify-between">
          <div className="flex items-center gap-2">
            <Trash2 className="w-4 h-4 text-[hsl(var(--notion-icon))]" />
            <span>Trash</span>
          </div>
          {trashedPages.length > 0 && (
            <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
              {trashedPages.length}
            </span>
          )}
        </button>
      </div>

      <div className="mx-3 my-2 border-t border-[hsl(var(--notion-divider))]" />

      {/* Profile / Sign Out */}
      <div className="px-2 pb-2">
        <div className="flex items-center gap-2 px-3 py-2.5">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-medium text-primary">
              {(profile?.name || 'U').slice(0, 2).toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0 text-left">
            <p className="text-sm font-medium text-foreground truncate">{profile?.name || 'User'}</p>
            <p className="text-xs text-muted-foreground truncate">{profile?.email || ''}</p>
          </div>
        </div>
        <button
          onClick={onSignOut}
          className="sidebar-item w-full text-muted-foreground hover:text-destructive"
        >
          <span className="text-sm">Sign out</span>
        </button>
      </div>
    </div>
  );
}
