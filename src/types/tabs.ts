export type SidebarSection = 'notes' | 'ai';
export type NotesSubSection = 'overview' | 'notes' | 'practice' | 'exams' | 'coming-soon';
export type MainView = 'content' | 'trash';

export type TabType = 'page' | 'ai' | 'section' | 'pomodoro';

export interface Tab {
  id: string;
  type: TabType;
  workspaceId: string | null;
  section: SidebarSection;
  subSection: NotesSubSection;
  mainView: MainView;
  selectedPageId: string | null;
  label: string;
  icon: string; // emoji or identifier
}

export const createTab = (
  workspaceId: string | null,
  label: string,
  opts?: { type?: TabType; icon?: string; selectedPageId?: string | null; section?: SidebarSection }
): Tab => ({
  id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
  type: opts?.type || 'section',
  workspaceId,
  section: opts?.section || 'notes',
  subSection: 'overview',
  mainView: 'content',
  selectedPageId: opts?.selectedPageId || null,
  label,
  icon: opts?.icon || '📄',
});
