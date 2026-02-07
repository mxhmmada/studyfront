export interface Block {
  id: string;
  type: 'text' | 'image' | 'heading1' | 'heading2' | 'heading3' | 'quote' | 'divider' | 'page';
  content: string;
  metadata?: string; // JSON string for type-specific data (e.g., image crop/resize)
  color?: string; // text color
  backgroundColor?: string; // background color
  createdAt?: number;
  // For page blocks, content stores the linked page ID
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
