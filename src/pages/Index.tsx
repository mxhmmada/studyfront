import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { PageEditor } from '@/components/PageEditor';
import { EmptyState } from '@/components/EmptyState';
import { SearchModal } from '@/components/SearchModal';
import { SettingsModal } from '@/components/SettingsModal';
import { NotesPage } from '@/components/NotesPage';
import { StudyfrontAI } from '@/components/StudyfrontAI';
import { TrashPage } from '@/components/TrashPage';
import { TabBar } from '@/components/TabBar';
import { SecondaryBar } from '@/components/SecondaryBar';
import { PomodoroPage } from '@/components/PomodoroPage';
import { Auth } from '@/components/Auth';
import { useAuth } from '@/hooks/useAuth';
import { useWorkspaces } from '@/hooks/useWorkspaces';
import { useDatabasePages } from '@/hooks/useDatabasePages';
import { useTabs } from '@/hooks/useTabs';
import { useTheme } from '@/hooks/useTheme';
import { NotesSubSection } from '@/types/tabs';
import { Page } from '@/types/models';
import { v4 as uuidv4 } from 'uuid';

const Index = () => {
  const { user, profile, loading: authLoading, signIn, signUp, signOut, isAuthenticated } = useAuth();
  const { isDarkMode, toggleDarkMode } = useTheme();

  const {
    workspaces,
    currentWorkspace,
    currentWorkspaceId,
    loading: workspacesLoading,
    addWorkspace,
    selectWorkspace,
  } = useWorkspaces(user?.id);

  const {
    tabs,
    activeTab,
    activeTabId,
    tabsLoaded,
    addTab,
    closeTab,
    switchTab,
    reorderTabs,
    loadPageInActiveTab,
    openAITab,
    setSection,
    setSubSection,
    setMainView,
    setSelectedPageId,
    setWorkspaceId,
    updateTab,
    updateTabLabel,
  } = useTabs(user?.id, currentWorkspaceId, currentWorkspace?.name || 'Notes');

  useEffect(() => {
    if (currentWorkspaceId && activeTab.workspaceId !== currentWorkspaceId) {
      setWorkspaceId(currentWorkspaceId);
    }
  }, [currentWorkspaceId]);

  const effectiveWorkspaceId = activeTab.workspaceId || currentWorkspaceId;

  const {
    pages,
    trashedPages,
    selectedPage,
    selectedPageId,
    isLoaded,
    addPage,
    updatePage,
    toggleFavorite,
    deletePage,
    restorePage,
    permanentlyDeletePage,
    movePage,
    selectPage,
  } = useDatabasePages(user?.id, effectiveWorkspaceId);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [showStylePanel, setShowStylePanel] = useState(false);

  useEffect(() => {
    if (activeTab.selectedPageId !== selectedPageId) {
      selectPage(activeTab.selectedPageId);
    }
  }, [activeTab.selectedPageId]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 't') {
        e.preventDefault();
        handleAddTab();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [effectiveWorkspaceId, currentWorkspace]);

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Auth onSignIn={signIn} onSignUp={signUp} />;
  }

  if (workspacesLoading || !isLoaded || !tabsLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading workspace...</div>
      </div>
    );
  }

  const handleSelectPage = (id: string) => {
    const page = pages.find(p => p.id === id);
    if (page) {
      const existingTab = tabs.find(t => t.type === 'page' && t.selectedPageId === id);
      if (existingTab) {
        switchTab(existingTab.id);
      } else {
        loadPageInActiveTab(effectiveWorkspaceId, id, page.title || 'Untitled', page.icon || '');
      }
    }
    selectPage(id);
  };

  const handleSelectSection = (section: NotesSubSection) => {
    setSubSection(section);
    setMainView('content');
  };

  const handleWorkspaceChange = (workspaceId: string) => {
    selectWorkspace(workspaceId);
    setWorkspaceId(workspaceId);
  };

  const handleAddWorkspace = async (name: string, type: string, icon?: string, institutionIcon?: string) => {
    const ws = await addWorkspace(name, type, icon, institutionIcon);
    if (ws) {
      setWorkspaceId(ws.id);
    }
  };

  const handleRestorePage = (pageId: string) => {
    restorePage(pageId);
    if (trashedPages.length === 1) setMainView('content');
  };

  const handleAddSubpage = (parentId: string) => {
    const childId = uuidv4();
    const newPage = addPage(parentId, childId);

    const parentPage = pages.find(p => p.id === parentId);
    if (parentPage) {
      const pageBlock = { id: uuidv4(), type: 'page' as const, content: childId };
      updatePage({
        ...parentPage,
        blocks: [...parentPage.blocks, pageBlock],
      });
    }

    loadPageInActiveTab(effectiveWorkspaceId, childId, newPage.title || 'Untitled', newPage.icon || '');
  };

  const handleAddTab = () => {
    addTab(effectiveWorkspaceId, 'New Tab', {
      type: 'section',
      icon: '',
    });
    setSearchOpen(true);
  };

  const handleUpdatePage = (updatedPage: Page) => {
    updatePage(updatedPage);
    tabs.forEach(tab => {
      if (tab.type === 'page' && tab.selectedPageId === updatedPage.id) {
        updateTab(tab.id, {
          label: updatedPage.title || 'Untitled',
          icon: updatedPage.icon || '',
        });
      }
    });
  };

  const handleSidebarSectionChange = (section: 'notes' | 'ai') => {
    if (section === 'ai') {
      openAITab(effectiveWorkspaceId);
    } else {
      setSection(section);
      setSubSection('overview');
    }
  };

  const handleOpenPomodoro = () => {
    const existing = tabs.find(t => t.label === 'Pomodoro');
    if (existing) {
      switchTab(existing.id);
    } else {
      addTab(effectiveWorkspaceId, 'Pomodoro', {
        type: 'section',
        icon: '⏱️',
      });
    }
  };

  // Get current page for secondary bar
  const currentPage = activeTab.type === 'page' && activeTab.selectedPageId
    ? pages.find(p => p.id === activeTab.selectedPageId) || null
    : null;

  const isPomodoro = activeTab.label === 'Pomodoro';

  const renderMainContent = () => {
    if (activeTab.mainView === 'trash') {
      return (
        <TrashPage
          trashedPages={trashedPages}
          onRestore={handleRestorePage}
          onPermanentDelete={permanentlyDeletePage}
        />
      );
    }

    // Pomodoro tab
    if (isPomodoro) {
      return <PomodoroPage />;
    }

    // AI tab
    if (activeTab.type === 'ai' || activeTab.section === 'ai') {
      return <StudyfrontAI />;
    }

    // Page tab
    if (activeTab.type === 'page' && activeTab.selectedPageId) {
      const page = pages.find(p => p.id === activeTab.selectedPageId);
      if (page) {
        return (
          <PageEditor
            page={page}
            pages={pages}
            onUpdatePage={handleUpdatePage}
            onAddPage={(parentId) => {
              if (parentId) {
                handleAddSubpage(parentId);
                return pages[pages.length - 1];
              }
              return addPage();
            }}
            onNavigateToPage={handleSelectPage}
          />
        );
      }
    }

    // Section tab (overview or notes list)
    if (activeTab.subSection === 'overview') {
      return <NotesPage onSelectSection={handleSelectSection} />;
    }

    // Fallback
    if (selectedPage) {
      return (
        <PageEditor
          page={selectedPage}
          pages={pages}
          onUpdatePage={handleUpdatePage}
          onAddPage={(parentId) => {
            if (parentId) {
              handleAddSubpage(parentId);
              return pages[pages.length - 1];
            }
            return addPage();
          }}
          onNavigateToPage={handleSelectPage}
        />
      );
    }

    return <EmptyState onCreatePage={() => addPage()} />;
  };

  return (
    <div className="flex h-screen w-full bg-background">
      <Sidebar
        pages={pages}
        trashedPages={trashedPages}
        selectedPageId={activeTab.selectedPageId || selectedPageId}
        onSelectPage={handleSelectPage}
        onAddPage={(parentId) => {
          if (parentId) {
            handleAddSubpage(parentId);
          } else {
            const newPage = addPage();
            loadPageInActiveTab(effectiveWorkspaceId, newPage.id, newPage.title || 'Untitled', newPage.icon || '');
          }
        }}
        onDeletePage={deletePage}
        onMovePage={movePage}
        isCollapsed={sidebarCollapsed}
        onToggleCollapsed={() => setSidebarCollapsed(!sidebarCollapsed)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenTrash={() => setMainView('trash')}
        activeSection={activeTab.section}
        onChangeSection={handleSidebarSectionChange}
        onOpenPomodoro={handleOpenPomodoro}
        workspaces={workspaces}
        currentWorkspace={currentWorkspace}
        onSelectWorkspace={handleWorkspaceChange}
        onAddWorkspace={handleAddWorkspace}
        profile={profile}
        onSignOut={signOut}
      />

      <div className="flex flex-col flex-1 min-h-0 min-w-0">
        <TabBar
          tabs={tabs}
          activeTabId={activeTabId}
          onSwitchTab={switchTab}
          onCloseTab={closeTab}
          onAddTab={handleAddTab}
          onReorderTabs={reorderTabs}
        />

        {/* Secondary bar - only for pages */}
        {currentPage && (
          <SecondaryBar
            currentPage={currentPage}
            pages={pages}
            onNavigateToPage={handleSelectPage}
            onToggleFavorite={toggleFavorite}
            onOpenPageOptions={() => setShowStylePanel(true)}
          />
        )}

        <div className="flex-1 min-h-0 overflow-hidden">
          {renderMainContent()}
        </div>
      </div>

      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        pages={pages}
        onSelectPage={handleSelectPage}
      />

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        isDarkMode={isDarkMode}
        onToggleDarkMode={toggleDarkMode}
      />
    </div>
  );
};

export default Index;
