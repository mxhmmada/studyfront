import { FileText } from 'lucide-react';

export function EmptyState({ onCreatePage }: { onCreatePage: () => void }) {
  return (
    <div className="flex-1 h-screen flex items-center justify-center bg-background">
      <div className="text-center max-w-md px-6">
        <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-notion-hover flex items-center justify-center">
          <FileText className="w-8 h-8 text-notion-icon" />
        </div>
        <h2 className="text-2xl font-semibold mb-2 text-foreground">No page selected</h2>
        <p className="text-muted-foreground mb-6">
          Select a page from the sidebar or create a new one to get started.
        </p>
        <button
          onClick={onCreatePage}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
        >
          Create a page
        </button>
      </div>
    </div>
  );
}
