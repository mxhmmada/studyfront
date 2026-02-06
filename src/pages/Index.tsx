import { useState, useEffect, useCallback } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { PageEditor } from '@/components/PageEditor';
import { EmptyState } from '@/components/EmptyState';
import { SearchModal } from '@/components/SearchModal';
import { SettingsModal } from '@/components/SettingsModal';
import { NotesPage } from '@/components/NotesPage';
import { StudyfrontAI } from '@/components/StudyfrontAI';
import { TrashPage } from '@/components/TrashPage';
import { usePages } from '@/hooks/usePages';
import { useTheme } from '@/hooks/useTheme';
import { loadCurrentWorkspaceId } from '@/utils/storage';

type SidebarSection = 'notes' | 'ai';
type NotesSubSection = 'overview' | 'notes' | 'practice' | 'exams' | 'coming-soon';
type MainView = 'content' | 'trash';

const Index = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<SidebarSection>('notes');
  const [notesSubSection, setNotesSubSection] = useState<NotesSubSection>('overview');
  const [mainView, setMainView] = useState<MainView>('content');
  const [currentWorkspaceId, setCurrentWorkspaceId] = useState<string>(() => {
    return loadCurrentWorkspaceId() || 'personal-1';
  });
  
  const { isDarkMode, toggleDarkMode } = useTheme();
  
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
  } = usePages(currentWorkspaceId);

  // Global keyboard shortcut for search (Cmd/Ctrl + K)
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

  const handleWorkspaceChange = useCallback((workspaceId: string) => {
    setCurrentWorkspaceId(workspaceId);
    setMainView('content');
    setNotesSubSection('overview');
  }, []);

  // Don't render until data is loaded from localStorage
  if (!isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  const handleSelectSection = (section: NotesSubSection) => {
    setNotesSubSection(section);
    setMainView('content');
  };

  const handleSelectPage = (id: string) => {
    selectPage(id);
    setActiveSection('notes'); // Always switch back to notes when selecting a page
    setNotesSubSection('notes');
    setMainView('content');
  };

  const handleOpenTrash = () => {
    setMainView('trash');
  };

  const handleRestorePage = (pageId: string) => {
    restorePage(pageId);
    if (trashedPages.length === 1) {
      setMainView('content');
    }
  };

  // Render main content based on active section and view
  const renderMainContent = () => {
    // Trash view
    if (mainView === 'trash') {
      return (
        <TrashPage
          trashedPages={trashedPages}
          onRestore={handleRestorePage}
          onPermanentDelete={permanentlyDeletePage}
        />
      );
    }

    // AI section
    if (activeSection === 'ai') {
      return <StudyfrontAI />;
    }

    // Notes section
    if (notesSubSection === 'overview') {
      return <NotesPage onSelectSection={handleSelectSection} />;
    }

    // Notes sub-section with page editor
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
    <div className="flex h-screen w-full bg-background">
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
        onOpenTrash={handleOpenTrash}
        activeSection={activeSection}
        onChangeSection={(section) => {
          setActiveSection(section);
          setMainView('content');
          if (section === 'notes') {
            setNotesSubSection('overview');
          }
        }}
        currentWorkspaceId={currentWorkspaceId}
        onWorkspaceChange={handleWorkspaceChange}
      />
      
      {renderMainContent()}

      {/* Modals */}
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
