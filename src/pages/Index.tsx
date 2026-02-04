import { useState } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { PageEditor } from '@/components/PageEditor';
import { EmptyState } from '@/components/EmptyState';
import { usePages } from '@/hooks/usePages';

const Index = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  
  const {
    pages,
    selectedPage,
    selectedPageId,
    isLoaded,
    addPage,
    updatePage,
    deletePage,
    selectPage,
  } = usePages();

  // Don't render until data is loaded from localStorage
  if (!isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full bg-background">
      <Sidebar
        pages={pages}
        selectedPageId={selectedPageId}
        onSelectPage={selectPage}
        onAddPage={addPage}
        onDeletePage={deletePage}
        isCollapsed={sidebarCollapsed}
        onToggleCollapsed={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      
      {selectedPage ? (
        <PageEditor
          page={selectedPage}
          onUpdatePage={updatePage}
        />
      ) : (
        <EmptyState onCreatePage={() => addPage()} />
      )}
    </div>
  );
};

export default Index;
