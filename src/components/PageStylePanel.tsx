import { X, Type, Maximize2, MoveRight } from 'lucide-react';
import { Page } from '@/types/models';
import { cn } from '@/lib/utils';

interface PageStylePanelProps {
  isOpen: boolean;
  onClose: () => void;
  page: Page;
  pageStyle: PageStyle;
  onUpdateStyle: (style: Partial<PageStyle>) => void;
  pages: Page[];
  onMovePage: (targetPageId: string | null) => void;
}

export interface PageStyle {
  typography: 'default' | 'serif' | 'mono';
  width: 'small' | 'medium' | 'full';
}

export function PageStylePanel({ 
  isOpen, 
  onClose, 
  page,
  pageStyle, 
  onUpdateStyle,
  pages,
  onMovePage 
}: PageStylePanelProps) {
  if (!isOpen) return null;

  const typographyOptions = [
    { value: 'default', label: 'Default', preview: 'Aa', className: '' },
    { value: 'serif', label: 'Serif', preview: 'Aa', className: 'font-serif' },
    { value: 'mono', label: 'Mono', preview: 'Aa', className: 'font-mono' },
  ] as const;

  const widthOptions = [
    { value: 'small', label: 'Small' },
    { value: 'medium', label: 'Medium' },
    { value: 'full', label: 'Full width' },
  ] as const;

  // Get pages that this page can be moved into (exclude self and children)
  const getDescendantIds = (pageId: string): string[] => {
    const children = pages.filter(p => p.parentId === pageId);
    return [pageId, ...children.flatMap(c => getDescendantIds(c.id))];
  };
  
  const excludeIds = new Set(getDescendantIds(page.id));
  const moveTargets = pages.filter(p => !excludeIds.has(p.id));

  return (
    <div className="fixed inset-y-0 right-0 w-72 bg-popover border-l border-border shadow-xl z-40 animate-slide-in-right">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <h3 className="text-sm font-semibold">Page style</h3>
        <button
          onClick={onClose}
          className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-notion-hover transition-colors"
        >
          <X className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>

      <div className="p-4 space-y-6 overflow-y-auto h-[calc(100vh-56px)] custom-scrollbar">
        {/* Typography Section */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Type className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium">Typography</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {typographyOptions.map(opt => (
              <button
                key={opt.value}
                onClick={() => onUpdateStyle({ typography: opt.value })}
                className={cn(
                  "flex flex-col items-center gap-1 p-3 rounded-lg border transition-colors",
                  pageStyle.typography === opt.value
                    ? "border-primary bg-primary/5"
                    : "border-border hover:bg-notion-hover"
                )}
              >
                <span className={cn("text-lg font-medium", opt.className)}>
                  {opt.preview}
                </span>
                <span className="text-xs text-muted-foreground">{opt.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Width Section */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Maximize2 className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium">Page width</span>
          </div>
          <div className="space-y-1">
            {widthOptions.map(opt => (
              <button
                key={opt.value}
                onClick={() => onUpdateStyle({ width: opt.value })}
                className={cn(
                  "w-full flex items-center justify-between px-3 py-2 rounded-lg transition-colors",
                  pageStyle.width === opt.value
                    ? "bg-primary/10 text-primary"
                    : "hover:bg-notion-hover"
                )}
              >
                <span className="text-sm">{opt.label}</span>
                {pageStyle.width === opt.value && (
                  <div className="w-2 h-2 rounded-full bg-primary" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Move Page Section */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <MoveRight className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium">Move page</span>
          </div>
          <div className="space-y-1 max-h-48 overflow-y-auto custom-scrollbar">
            <button
              onClick={() => onMovePage(null)}
              className={cn(
                "w-full flex items-center gap-2 px-3 py-2 rounded-lg transition-colors text-left",
                page.parentId === null
                  ? "bg-primary/10 text-primary"
                  : "hover:bg-notion-hover"
              )}
            >
              <span className="text-sm">📁 Root level</span>
            </button>
            {moveTargets.map(target => (
              <button
                key={target.id}
                onClick={() => onMovePage(target.id)}
                className={cn(
                  "w-full flex items-center gap-2 px-3 py-2 rounded-lg transition-colors text-left",
                  page.parentId === target.id
                    ? "bg-primary/10 text-primary"
                    : "hover:bg-notion-hover"
                )}
              >
                <span>{target.icon}</span>
                <span className="text-sm truncate">{target.title || 'Untitled'}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
