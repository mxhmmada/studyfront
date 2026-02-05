import { FileText, ChevronRight } from 'lucide-react';
import { Page } from '@/types/models';
import { cn } from '@/lib/utils';

interface PageBlockProps {
  page: Page;
  onClick: () => void;
  className?: string;
}

export function PageBlock({ page, onClick, className }: PageBlockProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-3 py-2 rounded-md",
        "bg-muted/50 hover:bg-notion-hover border border-border",
        "transition-colors text-left group",
        className
      )}
    >
      <span className="text-xl flex-shrink-0">{page.icon}</span>
      <span className="flex-1 text-sm font-medium truncate">
        {page.title || 'Untitled'}
      </span>
      <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
    </button>
  );
}
