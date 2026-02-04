export interface Block {
  id: string;
  type: 'text' | 'image' | 'heading1' | 'heading2' | 'heading3' | 'quote' | 'divider';
  content: string;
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
