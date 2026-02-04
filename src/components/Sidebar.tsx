import { useState } from 'react';
import { Search, Settings, User, Bell, Plus, ChevronLeft, Menu } from 'lucide-react';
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
}

export function Sidebar({
  pages,
  selectedPageId,
  onSelectPage,
  onAddPage,
  onDeletePage,
  isCollapsed,
  onToggleCollapsed,
}: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');

  // Filter pages based on search
  const filteredPages = searchQuery
    ? pages.filter(p => 
        p.title.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : pages;

  if (isCollapsed) {
    return (
      <div className="w-12 h-screen bg-sidebar border-r border-sidebar-border flex flex-col items-center py-3 gap-2">
        <button
          onClick={onToggleCollapsed}
          className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-notion-hover"
        >
          <Menu className="w-4 h-4 text-notion-icon" />
        </button>
      </div>
    );
  }

  return (
    <div className="w-60 h-screen bg-sidebar border-r border-sidebar-border flex flex-col custom-scrollbar overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-3 border-b border-sidebar-border">
        <span className="font-semibold text-foreground">Notes</span>
        <button
          onClick={onToggleCollapsed}
          className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-notion-hover"
        >
          <ChevronLeft className="w-4 h-4 text-notion-icon" />
        </button>
      </div>

      {/* Navigation Items */}
      <div className="px-2 py-2 space-y-0.5">
        <div className="sidebar-item">
          <Search className="w-4 h-4 text-notion-icon" />
          <span>Search</span>
        </div>
        <div className="sidebar-item">
          <Bell className="w-4 h-4 text-notion-icon" />
          <span>Inbox</span>
        </div>
        <div className="sidebar-item">
          <Settings className="w-4 h-4 text-notion-icon" />
          <span>Settings</span>
        </div>
      </div>

      {/* Divider */}
      <div className="mx-3 my-2 border-t border-notion-divider" />

      {/* Search Box */}
      <div className="px-2 pb-2">
        <div className="relative">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-notion-icon" />
          <input
            type="text"
            placeholder="Search pages..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-7 pr-3 py-1.5 text-sm bg-notion-hover rounded-md border-none outline-none placeholder:text-notion-placeholder focus:ring-1 focus:ring-primary/20"
          />
        </div>
      </div>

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
          pages={filteredPages}
          selectedPageId={selectedPageId}
          onSelect={onSelectPage}
          onAddPage={onAddPage}
          onDelete={onDeletePage}
        />
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-sidebar-border">
        <div className="sidebar-item">
          <User className="w-4 h-4 text-notion-icon" />
          <span>Account</span>
        </div>
      </div>
    </div>
  );
}
