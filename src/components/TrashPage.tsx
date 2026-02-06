import { Trash2, RotateCcw, XCircle } from 'lucide-react';
import { Page } from '@/types/models';
import { cn } from '@/lib/utils';

interface TrashedPageItem extends Page {
  deletedAt?: number;
  originalParentId?: string | null;
}

interface TrashPageProps {
  trashedPages: TrashedPageItem[];
  onRestore: (pageId: string) => void;
  onPermanentDelete: (pageId: string) => void;
}

export function TrashPage({ trashedPages, onRestore, onPermanentDelete }: TrashPageProps) {
  if (trashedPages.length === 0) {
    return (
      <div className="flex-1 h-screen flex flex-col items-center justify-center bg-background">
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
          <Trash2 className="w-8 h-8 text-muted-foreground" />
        </div>
        <h2 className="text-xl font-semibold text-foreground mb-2">Trash is empty</h2>
        <p className="text-muted-foreground text-center max-w-sm">
          Deleted pages will appear here. You can restore them or delete them permanently.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 h-screen overflow-y-auto bg-background">
      <div className="max-w-3xl mx-auto px-12 py-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
            <Trash2 className="w-5 h-5 text-muted-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Trash</h1>
            <p className="text-sm text-muted-foreground">
              {trashedPages.length} deleted {trashedPages.length === 1 ? 'page' : 'pages'}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          {trashedPages.map((page) => (
            <div
              key={page.id}
              className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors group"
            >
              <span className="text-xl flex-shrink-0">{page.icon || '📄'}</span>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground truncate">
                  {page.title || 'Untitled'}
                </p>
                <p className="text-xs text-muted-foreground">
                  Deleted {new Date(page.deletedAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => onRestore(page.id)}
                  className="flex items-center gap-1.5 px-2 py-1.5 text-sm text-foreground hover:bg-accent rounded-md transition-colors"
                  title="Restore page"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Restore</span>
                </button>
                <button
                  onClick={() => onPermanentDelete(page.id)}
                  className="flex items-center gap-1.5 px-2 py-1.5 text-sm text-destructive hover:bg-destructive/10 rounded-md transition-colors"
                  title="Delete permanently"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export type { TrashedPageItem as TrashedPage };
