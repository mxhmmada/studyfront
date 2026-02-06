import { useState, useCallback } from 'react';
import { Tab, TabType, SidebarSection, NotesSubSection, MainView, createTab } from '@/types/tabs';

export function useTabs(defaultWorkspaceId: string | null, defaultLabel: string) {
  const [tabs, setTabs] = useState<Tab[]>(() => [
    createTab(defaultWorkspaceId, defaultLabel, { type: 'section', icon: '📝' }),
  ]);
  const [activeTabId, setActiveTabId] = useState<string>(tabs[0]?.id);

  const activeTab = tabs.find(t => t.id === activeTabId) || tabs[0];

  const addTab = useCallback((workspaceId: string | null, label: string, opts?: { type?: TabType; icon?: string; selectedPageId?: string | null; section?: SidebarSection }) => {
    const newTab = createTab(workspaceId, label, opts);
    setTabs(prev => [...prev, newTab]);
    setActiveTabId(newTab.id);
    return newTab;
  }, []);

  const closeTab = useCallback((tabId: string) => {
    setTabs(prev => {
      if (prev.length <= 1) return prev; // Keep at least one tab
      const next = prev.filter(t => t.id !== tabId);
      if (activeTabId === tabId) {
        setActiveTabId(next[next.length - 1].id);
      }
      return next;
    });
  }, [activeTabId]);

  const updateTab = useCallback((tabId: string, updates: Partial<Tab>) => {
    setTabs(prev => prev.map(t => t.id === tabId ? { ...t, ...updates } : t));
  }, []);

  const switchTab = useCallback((tabId: string) => {
    setActiveTabId(tabId);
  }, []);

  // Open a page as a tab (find existing or create new)
  const openPageTab = useCallback((workspaceId: string | null, pageId: string, pageTitle: string, pageIcon: string) => {
    // Check if a tab for this page already exists
    const existing = tabs.find(t => t.type === 'page' && t.selectedPageId === pageId);
    if (existing) {
      setActiveTabId(existing.id);
      return existing;
    }
    // Create new page tab
    return addTab(workspaceId, pageTitle || 'Untitled', {
      type: 'page',
      icon: pageIcon || '📄',
      selectedPageId: pageId,
      section: 'notes',
    });
  }, [tabs, addTab]);

  // Open AI as a tab
  const openAITab = useCallback((workspaceId: string | null) => {
    const existing = tabs.find(t => t.type === 'ai');
    if (existing) {
      setActiveTabId(existing.id);
      return existing;
    }
    return addTab(workspaceId, 'StudyFront AI', {
      type: 'ai',
      icon: '🧠',
      section: 'ai',
    });
  }, [tabs, addTab]);

  // Convenience setters for active tab
  const setSection = useCallback((section: SidebarSection) => {
    updateTab(activeTabId, { section, mainView: 'content' });
  }, [activeTabId, updateTab]);

  const setSubSection = useCallback((subSection: NotesSubSection) => {
    updateTab(activeTabId, { subSection, mainView: 'content' });
  }, [activeTabId, updateTab]);

  const setMainView = useCallback((mainView: MainView) => {
    updateTab(activeTabId, { mainView });
  }, [activeTabId, updateTab]);

  const setSelectedPageId = useCallback((pageId: string | null) => {
    updateTab(activeTabId, { selectedPageId: pageId });
  }, [activeTabId, updateTab]);

  const setWorkspaceId = useCallback((workspaceId: string) => {
    updateTab(activeTabId, { 
      workspaceId, 
      mainView: 'content', 
      subSection: 'overview',
      selectedPageId: null,
    });
  }, [activeTabId, updateTab]);

  // Sync workspace label in tabs when workspaces load
  const updateTabLabel = useCallback((tabId: string, label: string) => {
    updateTab(tabId, { label });
  }, [updateTab]);

  return {
    tabs,
    activeTab,
    activeTabId,
    addTab,
    closeTab,
    updateTab,
    switchTab,
    openPageTab,
    openAITab,
    setSection,
    setSubSection,
    setMainView,
    setSelectedPageId,
    setWorkspaceId,
    updateTabLabel,
  };
}
