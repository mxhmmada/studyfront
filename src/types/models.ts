export interface Block {
  id: string;
  type: 'text' | 'image' | 'heading1' | 'heading2' | 'heading3' | 'quote' | 'divider' | 'page';
  content: string;
  // For page blocks, content stores the linked page ID
}

export interface Page {
  id: string;
  title: string;
  icon: string;
  banner?: string | null;
  parentId?: string | null;
  blocks: Block[];
  createdAt: number;
  updatedAt: number;
}
