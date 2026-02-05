import { useState, useMemo } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { ChevronRight, Plus, Trash2, FileText } from 'lucide-react';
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
  index: number;
  dragHandleProps?: any;
  isDragging?: boolean;
  isLastChild?: boolean;
  hasParent?: boolean;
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
  index,
  dragHandleProps,
  isDragging,
  isLastChild,
  hasParent,
}: PageTreeItemProps) {
  const [showActions, setShowActions] = useState(false);
  const children = getPageChildren(pages, page.id);
  const hasChildren = children.length > 0;
  const isExpanded = expandedIds.has(page.id);
  const isSelected = selectedPageId === page.id;

  return (
    <div className={cn("animate-fade-in relative", isDragging && "opacity-50")}>
      {/* L-shaped connector for nested items */}
      {hasParent && level > 0 && (
        <div className="absolute left-0 top-0 bottom-0 pointer-events-none" style={{ left: `${(level - 1) * 12 + 12}px` }}>
          {/* Vertical line */}
          <div 
            className="absolute w-px bg-border"
            style={{ 
              left: 0, 
              top: 0, 
              height: isLastChild ? '50%' : '100%' 
            }}
          />
          {/* Horizontal line */}
          <div 
            className="absolute h-px bg-border"
            style={{ 
              left: 0, 
              top: '50%', 
              width: '8px' 
            }}
          />
        </div>
      )}
      
      <div
        className={cn(
          "sidebar-item group relative",
          isSelected && "sidebar-item-active"
        )}
        style={{ paddingLeft: `${8 + level * 12}px` }}
        onClick={() => onSelect(page.id)}
        onMouseEnter={() => setShowActions(true)}
        onMouseLeave={() => setShowActions(false)}
        {...dragHandleProps}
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
        <span className="text-base flex-shrink-0">{page.icon || '📄'}</span>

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
        <div className="relative">
          {children.map((child, childIndex) => (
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
              index={childIndex}
              isLastChild={childIndex === children.length - 1}
              hasParent={true}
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
  onMovePage: (pageId: string, targetParentId: string | null) => void;
}

export function PageTree({ pages, selectedPageId, onSelect, onAddPage, onDelete, onMovePage }: PageTreeProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [dragOverPageId, setDragOverPageId] = useState<string | null>(null);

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

  // Get all descendant IDs of a page (to prevent dropping into own children)
  const getDescendantIds = (pageId: string): Set<string> => {
    const descendants = new Set<string>();
    const collectDescendants = (id: string) => {
      const children = pages.filter(p => p.parentId === id);
      children.forEach(child => {
        descendants.add(child.id);
        collectDescendants(child.id);
      });
    };
    collectDescendants(pageId);
    return descendants;
  };

  const handleDragEnd = (result: DropResult) => {
    setDragOverPageId(null);
    
    if (!result.destination) return;

    const draggedPageId = result.draggableId;
    const destinationId = result.destination.droppableId;
    
    // Get the dragged page
    const draggedPage = pages.find(p => p.id === draggedPageId);
    if (!draggedPage) return;

    // Prevent dropping into self or descendants
    const descendants = getDescendantIds(draggedPageId);
    if (destinationId !== 'root' && (destinationId === draggedPageId || descendants.has(destinationId))) {
      return;
    }

    // Determine new parent
    const newParentId = destinationId === 'root' ? null : destinationId;

    // Only move if parent actually changed
    if (draggedPage.parentId !== newParentId) {
      onMovePage(draggedPageId, newParentId);
      
      // Expand the parent if we moved into a page
      if (newParentId) {
        setExpandedIds(prev => new Set([...prev, newParentId]));
      }
    }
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
    <DragDropContext onDragEnd={handleDragEnd}>
      <Droppable droppableId="root" type="page">
        {(provided, snapshot) => (
          <div 
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={cn(
              "py-1 min-h-[50px] transition-colors",
              snapshot.isDraggingOver && "bg-primary/5"
            )}
          >
            {rootPages.map((page, index) => (
              <Draggable key={page.id} draggableId={page.id} index={index}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                  >
                    <PageTreeItem
                      page={page}
                      pages={pages}
                      level={0}
                      selectedPageId={selectedPageId}
                      expandedIds={expandedIds}
                      onToggleExpand={toggleExpand}
                      onSelect={onSelect}
                      onAddSubpage={onAddPage}
                      onDelete={onDelete}
                      index={index}
                      dragHandleProps={provided.dragHandleProps}
                      isDragging={snapshot.isDragging}
                      hasParent={false}
                    />
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
      
      {/* Drop zones for each page (to nest into) */}
      {pages.map(page => (
        <Droppable key={page.id} droppableId={page.id} type="page">
          {(provided, snapshot) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className={cn(
                "absolute inset-0 pointer-events-none transition-colors",
                snapshot.isDraggingOver && "bg-primary/10"
              )}
              style={{ display: 'none' }}
            >
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      ))}
    </DragDropContext>
  );
}
