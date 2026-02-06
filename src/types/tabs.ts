export type SidebarSection = 'notes' | 'ai';
export type NotesSubSection = 'overview' | 'notes' | 'practice' | 'exams' | 'coming-soon';
export type MainView = 'content' | 'trash';

export interface Tab {
  id: string;
  workspaceId: string | null;
  section: SidebarSection;
  subSection: NotesSubSection;
  mainView: MainView;
  selectedPageId: string | null;
  label: string;
}

export const createTab = (workspaceId: string | null, label: string): Tab => ({
  id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
  workspaceId,
  section: 'notes',
  subSection: 'overview',
  mainView: 'content',
  selectedPageId: null,
  label,
});
