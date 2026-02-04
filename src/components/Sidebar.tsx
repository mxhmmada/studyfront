import { useState } from 'react';
import { Search, Settings, Bell, Plus, PanelLeft, ChevronRight } from 'lucide-react';
import { Page } from '@/types/models';
import { PageTree } from './PageTree';
import { cn } from '@/lib/utils';

interface SidebarProps {
  pages: Page[];
  selectedPageId: string | null;
  onSelectPage: (id: string) => void;
  onAddPage: (parentId?: string) => void;
  onDeletePage: (id: string) => void;
  isCollapsed: boolean;
  onToggleCollapsed: () => void;
  onOpenSearch: () => void;
  onOpenSettings: () => void;
  onOpenInbox: () => void;
}

export function Sidebar({
  pages,
  selectedPageId,
  onSelectPage,
  onAddPage,
  onDeletePage,
  isCollapsed,
  onToggleCollapsed,
  onOpenSearch,
  onOpenSettings,
  onOpenInbox,
}: SidebarProps) {

  if (isCollapsed) {
    return (
      <div 
        className={cn(
          "w-12 h-screen bg-sidebar border-r border-sidebar-border flex flex-col items-center py-3 gap-2",
          "transition-all duration-200 ease-in-out"
        )}
      >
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
    <div 
      className={cn(
        "w-60 h-screen bg-sidebar border-r border-sidebar-border flex flex-col custom-scrollbar overflow-hidden",
        "transition-all duration-200 ease-in-out"
      )}
    >
      {/* Profile Section - Replaces old header */}
      <div className="flex items-center justify-between px-3 py-3 border-b border-sidebar-border">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <div className="w-7 h-7 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-medium text-primary">U</span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-foreground truncate">User</p>
            <p className="text-xs text-muted-foreground truncate">user@example.com</p>
          </div>
        </div>
        <button
          onClick={onToggleCollapsed}
          className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-notion-hover transition-colors flex-shrink-0"
          title="Collapse sidebar"
        >
          <PanelLeft className="w-4 h-4 text-notion-icon" />
        </button>
      </div>

      {/* Navigation Items */}
      <div className="px-2 py-2 space-y-0.5">
        <button 
          onClick={onOpenSearch}
          className="sidebar-item w-full justify-between"
        >
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-notion-icon" />
            <span>Search</span>
          </div>
          <span className="text-xs text-muted-foreground">⌘K</span>
        </button>
        <button 
          onClick={onOpenInbox}
          className="sidebar-item w-full"
        >
          <Bell className="w-4 h-4 text-notion-icon" />
          <span>Inbox</span>
        </button>
        <button 
          onClick={onOpenSettings}
          className="sidebar-item w-full"
        >
          <Settings className="w-4 h-4 text-notion-icon" />
          <span>Settings</span>
        </button>
      </div>

      {/* Divider */}
      <div className="mx-3 my-2 border-t border-notion-divider" />

      {/* Pages Section Header */}
      <div className="flex items-center justify-between px-3 py-1.5">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Pages</span>
        <button
          onClick={() => onAddPage()}
          className="w-5 h-5 flex items-center justify-center rounded hover:bg-notion-hover"
          title="New page"
        >
          <Plus className="w-3.5 h-3.5 text-notion-icon" />
        </button>
      </div>

      {/* Pages Tree */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <PageTree
          pages={pages}
          selectedPageId={selectedPageId}
          onSelect={onSelectPage}
          onAddPage={onAddPage}
          onDelete={onDeletePage}
        />
      </div>
    </div>
  );
}
