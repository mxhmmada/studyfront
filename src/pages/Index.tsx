import { useState, useEffect } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { PageEditor } from '@/components/PageEditor';
import { EmptyState } from '@/components/EmptyState';
import { SearchModal } from '@/components/SearchModal';
import { SettingsModal } from '@/components/SettingsModal';
import { NotesPage } from '@/components/NotesPage';
import { StudyfrontAI } from '@/components/StudyfrontAI';
import { usePages } from '@/hooks/usePages';
import { useTheme } from '@/hooks/useTheme';

type SidebarSection = 'notes' | 'ai';
type NotesSubSection = 'overview' | 'notes' | 'practice' | 'exams' | 'coming-soon';

const Index = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<SidebarSection>('notes');
  const [notesSubSection, setNotesSubSection] = useState<NotesSubSection>('overview');
  
  const { isDarkMode, toggleDarkMode } = useTheme();
  
  const {
    pages,
    selectedPage,
    selectedPageId,
    isLoaded,
    addPage,
    updatePage,
    deletePage,
    movePage,
    selectPage,
  } = usePages();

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
  };

  const handleSelectPage = (id: string) => {
    selectPage(id);
    setNotesSubSection('notes');
  };

  // Render main content based on active section
  const renderMainContent = () => {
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
        selectedPageId={selectedPageId}
        onSelectPage={handleSelectPage}
        onAddPage={addPage}
        onDeletePage={deletePage}
        onMovePage={movePage}
        isCollapsed={sidebarCollapsed}
        onToggleCollapsed={() => setSidebarCollapsed(!sidebarCollapsed)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        activeSection={activeSection}
        onChangeSection={(section) => {
          setActiveSection(section);
          if (section === 'notes') {
            setNotesSubSection('overview');
          }
        }}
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
