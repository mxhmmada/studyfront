import { Page } from '@/types/models';

const PAGES_KEY = 'notion-lite-pages';
const SELECTED_PAGE_KEY = 'notion-lite-selected-page';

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
