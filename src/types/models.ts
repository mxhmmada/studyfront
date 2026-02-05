export interface Block {
  id: string;
  type: 'text' | 'image' | 'heading1' | 'heading2' | 'heading3' | 'quote' | 'divider' | 'page';
  content: string;
  metadata?: string; // JSON string for type-specific data (e.g., image crop/resize)
  // For page blocks, content stores the linked page ID
}

export interface Page {
  id: string;
  title: string;
  icon: string;
  banner?: string | null;
  bannerOffsetY?: number; // Cover vertical offset for repositioning
  parentId?: string | null;
  workspaceId?: string; // Workspace this page belongs to
  blocks: Block[];
  createdAt: number;
  updatedAt: number;
}

export interface TrashedPage extends Page {
  deletedAt: number;
  originalParentId?: string | null;
}
