import { v4 as uuidv4 } from 'uuid';
import { Page, Block } from '@/types/models';

const EMOJI_LIST = ['📝', '📄', '📋', '📌', '📎', '🗒️', '💡', '⭐', '🎯', '📚', '🔖', '💼', '🏠', '🚀', '💻', '🎨'];

export const getRandomEmoji = (): string => {
  return EMOJI_LIST[Math.floor(Math.random() * EMOJI_LIST.length)];
};

export const createNewPage = (parentId?: string): Page => {
  return {
    id: uuidv4(),
    title: '',
    icon: '', // No icon by default
    banner: null,
    parentId: parentId || null,
    blocks: [createNewBlock('text')],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
};

export const createNewBlock = (type: Block['type'] = 'text', content = ''): Block => {
  return {
    id: uuidv4(),
    type,
    content,
  };
};

export const getPageChildren = (pages: Page[], parentId: string): Page[] => {
  return pages.filter(page => page.parentId === parentId);
};

export const buildPageTree = (pages: Page[]): Page[] => {
  return pages.filter(page => !page.parentId);
};
