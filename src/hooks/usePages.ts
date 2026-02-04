import { useState, useCallback, useEffect } from 'react';
import { Page } from '@/types/models';
import { loadPages, savePages, loadSelectedPageId, saveSelectedPageId } from '@/utils/storage';
import { createNewPage } from '@/utils/pageHelpers';

export function usePages() {
  const [pages, setPages] = useState<Page[]>([]);
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const storedPages = loadPages();
    const storedSelectedId = loadSelectedPageId();
    
    if (storedPages.length === 0) {
      // Create a welcome page if no pages exist
      const welcomePage = createNewPage();
      welcomePage.title = 'Welcome to Notes';
      welcomePage.icon = '👋';
      welcomePage.blocks = [
        { id: 'welcome-1', type: 'text', content: 'This is your personal workspace. Start typing here...' }
      ];
      setPages([welcomePage]);
      setSelectedPageId(welcomePage.id);
    } else {
      setPages(storedPages);
      setSelectedPageId(storedSelectedId || storedPages[0]?.id || null);
    }
    setIsLoaded(true);
  }, []);

  // Save to localStorage when pages change
  useEffect(() => {
    if (isLoaded) {
      savePages(pages);
    }
  }, [pages, isLoaded]);

  // Save selected page when it changes
  useEffect(() => {
    if (isLoaded) {
      saveSelectedPageId(selectedPageId);
    }
  }, [selectedPageId, isLoaded]);

  const selectedPage = pages.find(p => p.id === selectedPageId) || null;

  const addPage = useCallback((parentId?: string) => {
    const newPage = createNewPage(parentId);
    setPages(prev => [...prev, newPage]);
    setSelectedPageId(newPage.id);
    return newPage;
  }, []);

  const updatePage = useCallback((updatedPage: Page) => {
    setPages(prev => prev.map(p => 
      p.id === updatedPage.id 
        ? { ...updatedPage, updatedAt: Date.now() } 
        : p
    ));
  }, []);

  const deletePage = useCallback((pageId: string) => {
    // Also delete all children recursively
    const getAllDescendantIds = (id: string): string[] => {
      const children = pages.filter(p => p.parentId === id);
      return [id, ...children.flatMap(c => getAllDescendantIds(c.id))];
    };
    
    const idsToDelete = getAllDescendantIds(pageId);
    
    setPages(prev => {
      const remaining = prev.filter(p => !idsToDelete.includes(p.id));
      
      // If we deleted the selected page, select another one
      if (idsToDelete.includes(selectedPageId || '')) {
        const newSelectedId = remaining[0]?.id || null;
        setSelectedPageId(newSelectedId);
      }
      
      return remaining;
    });
  }, [pages, selectedPageId]);

  const movePage = useCallback((pageId: string, newParentId: string | null) => {
    // Prevent moving a page into itself or its descendants
    const getAllDescendantIds = (id: string): string[] => {
      const children = pages.filter(p => p.parentId === id);
      return [id, ...children.flatMap(c => getAllDescendantIds(c.id))];
    };
    
    if (newParentId && getAllDescendantIds(pageId).includes(newParentId)) {
      return; // Invalid move
    }

    setPages(prev => prev.map(p => 
      p.id === pageId 
        ? { ...p, parentId: newParentId, updatedAt: Date.now() } 
        : p
    ));
  }, [pages]);

  const selectPage = useCallback((pageId: string | null) => {
    setSelectedPageId(pageId);
  }, []);

  return {
    pages,
    selectedPage,
    selectedPageId,
    isLoaded,
    addPage,
    updatePage,
    deletePage,
    movePage,
    selectPage,
  };
}
