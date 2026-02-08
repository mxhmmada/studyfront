export type BlockType = 
  | 'text' | 'image' | 'heading1' | 'heading2' | 'heading3' 
  | 'quote' | 'divider' | 'page'
  | 'bulleted_list' | 'numbered_list' | 'to_do' | 'toggle'
  | 'code' | 'callout' | 'equation'
  | 'toggle_heading1' | 'toggle_heading2' | 'toggle_heading3';

export interface Block {
  id: string;
  type: BlockType;
  content: string;
  metadata?: string; // JSON string for type-specific data
  color?: string;
  backgroundColor?: string;
  checked?: boolean; // For to_do blocks
  collapsed?: boolean; // For toggle blocks
  children?: Block[]; // For toggle blocks (nested content)
  language?: string; // For code blocks
  createdAt?: number;
}

export interface Page {
  id: string;
  title: string;
  icon: string;
  banner?: string | null;
  bannerOffsetY?: number;
  parentId?: string | null;
  workspaceId?: string;
  blocks: Block[];
  isFavorite?: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface TrashedPage extends Page {
  deletedAt: number;
  originalParentId?: string | null;
}
