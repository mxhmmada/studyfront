import { useEffect } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { PageEditor } from '@/components/PageEditor';
import { EmptyState } from '@/components/EmptyState';
import { SearchModal } from '@/components/SearchModal';
import { SettingsModal } from '@/components/SettingsModal';
import { NotesPage } from '@/components/NotesPage';
import { StudyfrontAI } from '@/components/StudyfrontAI';
import { TrashPage } from '@/components/TrashPage';
import { TabBar } from '@/components/TabBar';
import { Auth } from '@/components/Auth';
import { useAuth } from '@/hooks/useAuth';
import { useWorkspaces } from '@/hooks/useWorkspaces';
import { useDatabasePages } from '@/hooks/useDatabasePages';
import { useTabs } from '@/hooks/useTabs';
import { useTheme } from '@/hooks/useTheme';
import { useState } from 'react';
import { NotesSubSection } from '@/types/tabs';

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
    addTab,
    closeTab,
    switchTab,
    setSection,
    setSubSection,
    setMainView,
    setSelectedPageId,
    setWorkspaceId,
    updateTabLabel,
  } = useTabs(currentWorkspaceId, currentWorkspace?.name || 'Notes');

  // Sync tab workspace when workspace changes externally
  useEffect(() => {
    if (currentWorkspaceId && activeTab.workspaceId !== currentWorkspaceId) {
      setWorkspaceId(currentWorkspaceId);
    }
  }, [currentWorkspaceId]);

  // Update tab label when workspace name loads
  useEffect(() => {
    if (currentWorkspace) {
      updateTabLabel(activeTabId, currentWorkspace.name);
    }
  }, [currentWorkspace?.name, activeTabId]);

  // Use the active tab's workspace for pages
  const effectiveWorkspaceId = activeTab.workspaceId || currentWorkspaceId;

  const {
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
  } = useDatabasePages(user?.id, effectiveWorkspaceId);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Sync selected page from tab to pages hook
  useEffect(() => {
    if (activeTab.selectedPageId !== selectedPageId) {
      selectPage(activeTab.selectedPageId);
    }
  }, [activeTab.selectedPageId]);

  // Global keyboard shortcut for search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Auth loading
  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  // Not authenticated
  if (!isAuthenticated) {
    return <Auth onSignIn={signIn} onSignUp={signUp} />;
  }

  // Data loading
  if (workspacesLoading || !isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading workspace...</div>
      </div>
    );
  }

  const handleSelectPage = (id: string) => {
    selectPage(id);
    setSelectedPageId(id);
    setSection('notes');
    setSubSection('notes');
    setMainView('content');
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

  const handleAddTab = () => {
    const ws = currentWorkspace;
    addTab(currentWorkspaceId, ws?.name || 'New Tab');
  };

  // Render main content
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

    if (activeTab.section === 'ai') {
      return <StudyfrontAI />;
    }

    if (activeTab.subSection === 'overview') {
      return <NotesPage onSelectSection={handleSelectSection} />;
    }

    if (selectedPage) {
      return (
        <PageEditor
          page={selectedPage}
          pages={pages}
          onUpdatePage={updatePage}
          onAddPage={addPage}
          onNavigateToPage={handleSelectPage}
        />
      );
    }

    return <EmptyState onCreatePage={() => addPage()} />;
  };

  return (
    <div className="flex flex-col h-screen w-full bg-background">
      {/* Tab Bar */}
      <TabBar
        tabs={tabs}
        activeTabId={activeTabId}
        workspaces={workspaces}
        onSwitchTab={switchTab}
        onCloseTab={closeTab}
        onAddTab={handleAddTab}
      />

      <div className="flex flex-1 min-h-0">
        <Sidebar
          pages={pages}
          trashedPages={trashedPages}
          selectedPageId={selectedPageId}
          onSelectPage={handleSelectPage}
          onAddPage={addPage}
          onDeletePage={deletePage}
          onMovePage={movePage}
          isCollapsed={sidebarCollapsed}
          onToggleCollapsed={() => setSidebarCollapsed(!sidebarCollapsed)}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenTrash={() => setMainView('trash')}
          activeSection={activeTab.section}
          onChangeSection={(section) => {
            setSection(section);
            if (section === 'notes') setSubSection('overview');
          }}
          workspaces={workspaces}
          currentWorkspace={currentWorkspace}
          onSelectWorkspace={handleWorkspaceChange}
          onAddWorkspace={handleAddWorkspace}
          profile={profile}
          onSignOut={signOut}
        />

        {renderMainContent()}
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
