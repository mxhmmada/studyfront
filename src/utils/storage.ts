import { Page, TrashedPage } from '@/types/models';
import { Workspace } from '@/types/workspace';

const PAGES_KEY = 'notion-lite-pages';
const SELECTED_PAGE_KEY = 'notion-lite-selected-page';
const TRASH_KEY = 'notion-lite-trash';
const WORKSPACES_KEY = 'notion-lite-workspaces';
const CURRENT_WORKSPACE_KEY = 'notion-lite-current-workspace';

export const loadPages = (): Page[] => {
  try {
    const data = localStorage.getItem(PAGES_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const savePages = (pages: Page[]): void => {
  localStorage.setItem(PAGES_KEY, JSON.stringify(pages));
};

export const loadSelectedPageId = (): string | null => {
  return localStorage.getItem(SELECTED_PAGE_KEY);
};

export const saveSelectedPageId = (id: string | null): void => {
  if (id) {
    localStorage.setItem(SELECTED_PAGE_KEY, id);
  } else {
    localStorage.removeItem(SELECTED_PAGE_KEY);
  }
};

// Trash storage
export const loadTrash = (): TrashedPage[] => {
  try {
    const data = localStorage.getItem(TRASH_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const saveTrash = (trashedPages: TrashedPage[]): void => {
  localStorage.setItem(TRASH_KEY, JSON.stringify(trashedPages));
};

// Workspace storage
export const loadWorkspaces = (): Workspace[] | null => {
  try {
    const data = localStorage.getItem(WORKSPACES_KEY);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
};

export const saveWorkspaces = (workspaces: Workspace[]): void => {
  localStorage.setItem(WORKSPACES_KEY, JSON.stringify(workspaces));
};

export const loadCurrentWorkspaceId = (): string | null => {
  return localStorage.getItem(CURRENT_WORKSPACE_KEY);
};

export const saveCurrentWorkspaceId = (id: string): void => {
  localStorage.setItem(CURRENT_WORKSPACE_KEY, id);
};
