import { useMemo } from 'react';
import { Star, MoreHorizontal, ChevronRight } from 'lucide-react';
import { Page } from '@/types/models';
import { cn } from '@/lib/utils';

interface SecondaryBarProps {
  currentPage: Page | null;
  pages: Page[];
  onNavigateToPage: (pageId: string) => void;
  onToggleFavorite: (pageId: string) => void;
  onOpenPageOptions: () => void;
}

function formatTimeAgo(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return 'Edited just now';
  if (minutes < 60) return `Edited ${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  if (hours < 24) return `Edited ${hours} hour${hours > 1 ? 's' : ''} ago`;
  if (days < 7) return `Edited ${days} day${days > 1 ? 's' : ''} ago`;
  return `Edited ${new Date(timestamp).toLocaleDateString()}`;
}

export function SecondaryBar({ currentPage, pages, onNavigateToPage, onToggleFavorite, onOpenPageOptions }: SecondaryBarProps) {
  // Build breadcrumb path
  const breadcrumbs = useMemo(() => {
    if (!currentPage) return [];
    const path: Page[] = [];
    let current: Page | undefined = currentPage;
    while (current) {
      path.unshift(current);
      current = current.parentId ? pages.find(p => p.id === current!.parentId) : undefined;
    }
    return path;
  }, [currentPage, pages]);

  if (!currentPage) return null;

  return (
    <div className="flex items-center justify-between h-10 px-4 border-b border-border bg-background/80 backdrop-blur-sm shrink-0">
      {/* Left: Breadcrumbs */}
      <div className="flex items-center gap-1 min-w-0 overflow-hidden">
        {breadcrumbs.map((page, i) => (
          <div key={page.id} className="flex items-center gap-1 min-w-0">
            {i > 0 && <ChevronRight className="w-3 h-3 text-muted-foreground flex-shrink-0" />}
            <button
              onClick={() => onNavigateToPage(page.id)}
              className={cn(
                "flex items-center gap-1.5 px-1.5 py-0.5 rounded text-sm hover:bg-[hsl(var(--notion-hover))] transition-colors truncate min-w-0",
                page.id === currentPage.id ? "text-foreground font-medium" : "text-muted-foreground"
              )}
            >
              {page.icon && <span className="text-sm flex-shrink-0">{page.icon}</span>}
              <span className="truncate">{page.title || 'Untitled'}</span>
            </button>
          </div>
        ))}
      </div>

      {/* Right: Controls */}
      <div className="flex items-center gap-1.5 flex-shrink-0">
        {/* Last edited */}
        <span className="text-xs text-muted-foreground hidden sm:block">
          {formatTimeAgo(currentPage.updatedAt)}
        </span>

        {/* Favorite star */}
        <button
          onClick={() => onToggleFavorite(currentPage.id)}
          className="w-7 h-7 flex items-center justify-center rounded hover:bg-[hsl(var(--notion-hover))] transition-colors"
          title={currentPage.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Star
            className={cn(
              "w-4 h-4 transition-colors",
              currentPage.isFavorite
                ? "fill-primary text-primary"
                : "text-muted-foreground"
            )}
          />
        </button>

        {/* Page options */}
        <button
          onClick={onOpenPageOptions}
          className="w-7 h-7 flex items-center justify-center rounded hover:bg-[hsl(var(--notion-hover))] transition-colors"
          title="Page options"
        >
          <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>
    </div>
  );
}
