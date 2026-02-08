import { useState, useCallback, useEffect, useRef } from 'react';
import { Tab, TabType, SidebarSection, NotesSubSection, MainView, createTab } from '@/types/tabs';
import { supabase } from '@/integrations/supabase/client';

export function useTabs(userId: string | undefined, defaultWorkspaceId: string | null, defaultLabel: string) {
  const [tabs, setTabs] = useState<Tab[]>(() => [
    createTab(defaultWorkspaceId, 'New Tab', { type: 'section', icon: '' }),
  ]);
  const [activeTabId, setActiveTabId] = useState<string>(tabs[0]?.id);
  const [loaded, setLoaded] = useState(false);
  const saveTimer = useRef<NodeJS.Timeout | null>(null);

  const activeTab = tabs.find(t => t.id === activeTabId) || tabs[0];

  // Load tabs from database on mount
  useEffect(() => {
    if (!userId) return;
    
    const loadTabs = async () => {
      const { data } = await (supabase
        .from('user_tabs' as any)
        .select('*')
        .eq('user_id', userId)
        .maybeSingle() as any);

      if (data && Array.isArray((data as any).tabs) && (data as any).tabs.length > 0) {
        const loadedTabs = (data as any).tabs as unknown as Tab[];
        setTabs(loadedTabs);
        if ((data as any).active_tab_id && loadedTabs.some(t => t.id === (data as any).active_tab_id)) {
          setActiveTabId((data as any).active_tab_id);
        } else {
          setActiveTabId(loadedTabs[0].id);
        }
      }
      setLoaded(true);
    };
    
    loadTabs();
  }, [userId]);

  // Save tabs to database (debounced)
  const saveTabsToDb = useCallback((newTabs: Tab[], newActiveTabId: string) => {
    if (!userId) return;
    
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      await (supabase
        .from('user_tabs' as any) as any)
        .upsert({
          user_id: userId,
          tabs: newTabs as any,
          active_tab_id: newActiveTabId,
        }, { onConflict: 'user_id' });
    }, 800);
  }, [userId]);

  // Auto-save whenever tabs or activeTabId change
  useEffect(() => {
    if (!loaded || !userId) return;
    saveTabsToDb(tabs, activeTabId);
  }, [tabs, activeTabId, loaded, userId, saveTabsToDb]);

  const addTab = useCallback((workspaceId: string | null, label: string, opts?: { type?: TabType; icon?: string; selectedPageId?: string | null; section?: SidebarSection }) => {
    const newTab = createTab(workspaceId, label, opts);
    setTabs(prev => [...prev, newTab]);
    setActiveTabId(newTab.id);
    return newTab;
  }, []);

  const closeTab = useCallback((tabId: string) => {
    setTabs(prev => {
      if (prev.length <= 1) return prev;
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

  const reorderTabs = useCallback((fromIndex: number, toIndex: number) => {
    setTabs(prev => {
      const result = [...prev];
      const [moved] = result.splice(fromIndex, 1);
      result.splice(toIndex, 0, moved);
      return result;
    });
  }, []);

  // Load a page into the currently active tab (replaces its content)
  const loadPageInActiveTab = useCallback((workspaceId: string | null, pageId: string, pageTitle: string, pageIcon: string) => {
    updateTab(activeTabId, {
      type: 'page',
      workspaceId,
      selectedPageId: pageId,
      label: pageTitle || 'Untitled',
      icon: pageIcon || '',
      section: 'notes',
      mainView: 'content',
    });
  }, [activeTabId, updateTab]);

  // Open AI as a tab (reuses existing AI tab or creates new)
  const openAITab = useCallback((workspaceId: string | null) => {
    const existing = tabs.find(t => t.type === 'ai');
    if (existing) {
      setActiveTabId(existing.id);
      return existing;
    }
    return addTab(workspaceId, 'StudyFront AI', {
      type: 'ai',
      icon: '✨',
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

  const updateTabLabel = useCallback((tabId: string, label: string) => {
    updateTab(tabId, { label });
  }, [updateTab]);

  return {
    tabs,
    activeTab,
    activeTabId,
    tabsLoaded: loaded,
    addTab,
    closeTab,
    updateTab,
    switchTab,
    reorderTabs,
    loadPageInActiveTab,
    openAITab,
    setSection,
    setSubSection,
    setMainView,
    setSelectedPageId,
    setWorkspaceId,
    updateTabLabel,
  };
}
