import { useState, useCallback, useEffect } from 'react';
import { Page, TrashedPage, Block } from '@/types/models';
import { 
  loadPages, savePages, 
  loadSelectedPageId, saveSelectedPageId,
  loadTrash, saveTrash 
} from '@/utils/storage';
import { createNewPage } from '@/utils/pageHelpers';
import { v4 as uuidv4 } from 'uuid';

export function usePages(workspaceId?: string) {
  const [pages, setPages] = useState<Page[]>([]);
  const [trashedPages, setTrashedPages] = useState<TrashedPage[]>([]);
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localStorage on mount or workspace change
  useEffect(() => {
    const storedPages = loadPages();
    const storedTrash = loadTrash();
    const storedSelectedId = loadSelectedPageId();
    
    // Strictly filter by workspace — no fallback to orphaned pages
    const workspacePages = workspaceId 
      ? storedPages.filter(p => p.workspaceId === workspaceId)
      : storedPages;
    
    const workspaceTrash = workspaceId
      ? storedTrash.filter(p => p.workspaceId === workspaceId)
      : storedTrash;
    
    // Only create a welcome page if this workspace has NEVER had pages created
    const welcomeKey = `notion-lite-welcome-${workspaceId || 'default'}`;
    if (workspacePages.length === 0 && !localStorage.getItem(welcomeKey)) {
      localStorage.setItem(welcomeKey, 'true');
      const welcomePage = createNewPage();
      welcomePage.title = 'Welcome to Notes';
      welcomePage.icon = '👋';
      welcomePage.workspaceId = workspaceId;
      welcomePage.blocks = [
        { id: 'welcome-1', type: 'text', content: 'This is your workspace. Start typing here...' }
      ];
      setPages([welcomePage]);
      setSelectedPageId(welcomePage.id);
    } else {
      setPages(workspacePages);
      // Only select stored page if it belongs to this workspace
      const validSelectedId = workspacePages.find(p => p.id === storedSelectedId)?.id;
      setSelectedPageId(validSelectedId || workspacePages[0]?.id || null);
    }
    
    setTrashedPages(workspaceTrash);
    setIsLoaded(true);
  }, [workspaceId]);

  // Save all pages to localStorage when pages change
  useEffect(() => {
    if (isLoaded) {
      // Merge with pages from other workspaces
      const allStoredPages = loadPages();
      const otherWorkspacePages = workspaceId 
        ? allStoredPages.filter(p => p.workspaceId && p.workspaceId !== workspaceId)
        : [];
      savePages([...otherWorkspacePages, ...pages]);
    }
  }, [pages, isLoaded, workspaceId]);

  // Save trash
  useEffect(() => {
    if (isLoaded) {
      const allStoredTrash = loadTrash();
      const otherWorkspaceTrash = workspaceId
        ? allStoredTrash.filter(p => p.workspaceId && p.workspaceId !== workspaceId)
        : [];
      saveTrash([...otherWorkspaceTrash, ...trashedPages]);
    }
  }, [trashedPages, isLoaded, workspaceId]);

  // Save selected page when it changes
  useEffect(() => {
    if (isLoaded) {
      saveSelectedPageId(selectedPageId);
    }
  }, [selectedPageId, isLoaded]);

  const selectedPage = pages.find(p => p.id === selectedPageId) || null;

  const addPage = useCallback((parentId?: string) => {
    const newPage = createNewPage(parentId);
    newPage.workspaceId = workspaceId;
    
    // If creating a child page, add a page block to the parent
    if (parentId) {
      setPages(prev => {
        const updatedPages = prev.map(p => {
          if (p.id === parentId) {
            const pageBlock: Block = {
              id: uuidv4(),
              type: 'page',
              content: newPage.id, // Reference to the new page
            };
            return {
              ...p,
              blocks: [...p.blocks, pageBlock],
              updatedAt: Date.now(),
            };
          }
          return p;
        });
        return [...updatedPages, newPage];
      });
    } else {
      setPages(prev => [...prev, newPage]);
    }
    
    setSelectedPageId(newPage.id);
    return newPage;
  }, [workspaceId]);

  const updatePage = useCallback((updatedPage: Page) => {
    setPages(prev => prev.map(p => 
      p.id === updatedPage.id 
        ? { ...updatedPage, updatedAt: Date.now() } 
        : p
    ));
  }, []);

  const deletePage = useCallback((pageId: string) => {
    // Get all pages to delete (page and descendants)
    const getAllDescendantIds = (id: string): string[] => {
      const children = pages.filter(p => p.parentId === id);
      return [id, ...children.flatMap(c => getAllDescendantIds(c.id))];
    };
    
    const idsToDelete = getAllDescendantIds(pageId);
    const pagesToTrash = pages.filter(p => idsToDelete.includes(p.id));
    
    // Move pages to trash
    const trashedNow = pagesToTrash.map(p => ({
      ...p,
      deletedAt: Date.now(),
      originalParentId: p.parentId,
    }));
    
    setTrashedPages(prev => [...prev, ...trashedNow]);
    
    // Remove from pages
    setPages(prev => {
      const remaining = prev.filter(p => !idsToDelete.includes(p.id));
      
      // Also remove any page blocks referencing deleted pages
      const cleanedPages = remaining.map(p => ({
        ...p,
        blocks: p.blocks.filter(b => 
          b.type !== 'page' || !idsToDelete.includes(b.content)
        ),
      }));
      
      // If we deleted the selected page, select another one
      if (idsToDelete.includes(selectedPageId || '')) {
        const newSelectedId = cleanedPages[0]?.id || null;
        setSelectedPageId(newSelectedId);
      }
      
      return cleanedPages;
    });
  }, [pages, selectedPageId]);

  const restorePage = useCallback((pageId: string) => {
    const pageToRestore = trashedPages.find(p => p.id === pageId);
    if (!pageToRestore) return;

    // Remove from trash
    setTrashedPages(prev => prev.filter(p => p.id !== pageId));

    // Restore to pages (with original parent if it still exists)
    const { deletedAt, originalParentId, ...restoredPage } = pageToRestore;
    const parentExists = pages.some(p => p.id === originalParentId);
    
    const finalPage: Page = {
      ...restoredPage,
      parentId: parentExists ? originalParentId : null,
      updatedAt: Date.now(),
    };

    setPages(prev => [...prev, finalPage]);
    setSelectedPageId(pageId);
  }, [trashedPages, pages]);

  const permanentlyDeletePage = useCallback((pageId: string) => {
    setTrashedPages(prev => prev.filter(p => p.id !== pageId));
  }, []);

  const movePage = useCallback((pageId: string, newParentId: string | null) => {
    // Prevent moving a page into itself or its descendants
    const getAllDescendantIds = (id: string): string[] => {
      const children = pages.filter(p => p.parentId === id);
      return [id, ...children.flatMap(c => getAllDescendantIds(c.id))];
    };
    
    if (newParentId && getAllDescendantIds(pageId).includes(newParentId)) {
      return; // Invalid move
    }

    setPages(prev => {
      let updated = prev.map(p => 
        p.id === pageId 
          ? { ...p, parentId: newParentId, updatedAt: Date.now() } 
          : p
      );

      // INVARIANT: Remove page-block from old parent's content
      const movedPage = prev.find(p => p.id === pageId);
      const oldParentId = movedPage?.parentId;
      if (oldParentId) {
        updated = updated.map(p => {
          if (p.id === oldParentId) {
            return {
              ...p,
              blocks: p.blocks.filter(b => !(b.type === 'page' && b.content === pageId)),
              updatedAt: Date.now(),
            };
          }
          return p;
        });
      }

      // INVARIANT: Add page-block to new parent's content
      if (newParentId) {
        const alreadyHasBlock = updated.find(p => p.id === newParentId)?.blocks.some(b => b.type === 'page' && b.content === pageId);
        if (!alreadyHasBlock) {
          updated = updated.map(p => {
            if (p.id === newParentId) {
              const pageBlock: Block = { id: uuidv4(), type: 'page', content: pageId };
              return {
                ...p,
                blocks: [...p.blocks, pageBlock],
                updatedAt: Date.now(),
              };
            }
            return p;
          });
        }
      }

      return updated;
    });
  }, [pages]);

  const selectPage = useCallback((pageId: string | null) => {
    setSelectedPageId(pageId);
  }, []);

  return {
    pages,
    trashedPages,
    selectedPage,
    selectedPageId,
    isLoaded,
    addPage,
    updatePage,
    deletePage,
    restorePage,
    permanentlyDeletePage,
    movePage,
    selectPage,
  };
}
