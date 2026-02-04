import { useState, useMemo } from 'react';
import { ChevronRight, Plus, MoreHorizontal, Trash2, FileText } from 'lucide-react';
import { Page } from '@/types/models';
import { getPageChildren } from '@/utils/pageHelpers';
import { cn } from '@/lib/utils';

interface PageTreeItemProps {
  page: Page;
  pages: Page[];
  level: number;
  selectedPageId: string | null;
  expandedIds: Set<string>;
  onToggleExpand: (id: string) => void;
  onSelect: (id: string) => void;
  onAddSubpage: (parentId: string) => void;
  onDelete: (id: string) => void;
}

function PageTreeItem({
  page,
  pages,
  level,
  selectedPageId,
  expandedIds,
  onToggleExpand,
  onSelect,
  onAddSubpage,
  onDelete,
}: PageTreeItemProps) {
  const [showActions, setShowActions] = useState(false);
  const children = getPageChildren(pages, page.id);
  const hasChildren = children.length > 0;
  const isExpanded = expandedIds.has(page.id);
  const isSelected = selectedPageId === page.id;

  return (
    <div className="animate-fade-in">
      <div
        className={cn(
          "sidebar-item group relative",
          isSelected && "sidebar-item-active"
        )}
        style={{ paddingLeft: `${8 + level * 12}px` }}
        onClick={() => onSelect(page.id)}
        onMouseEnter={() => setShowActions(true)}
        onMouseLeave={() => setShowActions(false)}
      >
        {/* Expand/Collapse button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleExpand(page.id);
          }}
          className={cn(
            "w-5 h-5 flex items-center justify-center rounded hover:bg-notion-hover transition-transform",
            !hasChildren && "invisible"
          )}
        >
          <ChevronRight 
            className={cn(
              "w-3.5 h-3.5 text-notion-icon transition-transform",
              isExpanded && "rotate-90"
            )} 
          />
        </button>

        {/* Icon */}
        <span className="text-base flex-shrink-0">{page.icon}</span>

        {/* Title */}
        <span className="flex-1 truncate text-sm">
          {page.title || 'Untitled'}
        </span>

        {/* Action buttons */}
        <div 
          className={cn(
            "flex items-center gap-0.5 transition-opacity",
            showActions ? "opacity-100" : "opacity-0"
          )}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAddSubpage(page.id);
            }}
            className="w-6 h-6 flex items-center justify-center rounded hover:bg-notion-hover"
            title="Add subpage"
          >
            <Plus className="w-3.5 h-3.5 text-notion-icon" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(page.id);
            }}
            className="w-6 h-6 flex items-center justify-center rounded hover:bg-destructive/10"
            title="Delete page"
          >
            <Trash2 className="w-3.5 h-3.5 text-notion-icon hover:text-destructive" />
          </button>
        </div>
      </div>

      {/* Children */}
      {hasChildren && isExpanded && (
        <div>
          {children.map(child => (
            <PageTreeItem
              key={child.id}
              page={child}
              pages={pages}
              level={level + 1}
              selectedPageId={selectedPageId}
              expandedIds={expandedIds}
              onToggleExpand={onToggleExpand}
              onSelect={onSelect}
              onAddSubpage={onAddSubpage}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface PageTreeProps {
  pages: Page[];
  selectedPageId: string | null;
  onSelect: (id: string) => void;
  onAddPage: (parentId?: string) => void;
  onDelete: (id: string) => void;
}

export function PageTree({ pages, selectedPageId, onSelect, onAddPage, onDelete }: PageTreeProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  // Root level pages (no parent)
  const rootPages = useMemo(() => pages.filter(p => !p.parentId), [pages]);

  const toggleExpand = (id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  if (rootPages.length === 0) {
    return (
      <div className="px-3 py-6 text-center">
        <FileText className="w-8 h-8 mx-auto mb-2 text-notion-icon" />
        <p className="text-sm text-muted-foreground mb-3">No pages yet</p>
        <button
          onClick={() => onAddPage()}
          className="text-sm text-primary hover:underline"
        >
          Create your first page
        </button>
      </div>
    );
  }

  return (
    <div className="py-1">
      {rootPages.map(page => (
        <PageTreeItem
          key={page.id}
          page={page}
          pages={pages}
          level={0}
          selectedPageId={selectedPageId}
          expandedIds={expandedIds}
          onToggleExpand={toggleExpand}
          onSelect={onSelect}
          onAddSubpage={onAddPage}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
