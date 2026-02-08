import { useState } from 'react';
import { Type, Heading1, Heading2, Heading3, Quote, Trash2, Copy, ArrowRight, Palette, ChevronRight, Minus, FileText, List, ListOrdered, Code, CheckSquare, MessageSquare, Calculator, ToggleLeft, RefreshCw } from 'lucide-react';
import { Block, BlockType, Page } from '@/types/models';
import { cn } from '@/lib/utils';

interface BlockOptionsMenuProps {
  block: Block;
  onChangeType: (type: BlockType) => void;
  onDelete: () => void;
  onDuplicate?: () => void;
  onMoveTo?: (pageId: string) => void;
  onColorChange?: (color: string | undefined, bg: string | undefined) => void;
  onClose: () => void;
  pages?: Page[];
}

const TEXT_COLORS = [
  { label: 'Default', value: undefined, preview: 'text-foreground' },
  { label: 'Gray', value: 'hsl(var(--muted-foreground))', preview: 'text-muted-foreground' },
  { label: 'Red', value: 'hsl(0, 72%, 51%)', preview: 'text-red-500' },
  { label: 'Orange', value: 'hsl(25, 95%, 53%)', preview: 'text-orange-500' },
  { label: 'Yellow', value: 'hsl(48, 96%, 53%)', preview: 'text-yellow-500' },
  { label: 'Green', value: 'hsl(142, 76%, 36%)', preview: 'text-green-600' },
  { label: 'Blue', value: 'hsl(217, 91%, 60%)', preview: 'text-blue-500' },
  { label: 'Purple', value: 'hsl(263, 70%, 50%)', preview: 'text-purple-600' },
];

const BG_COLORS = [
  { label: 'Default', value: undefined, preview: 'bg-transparent' },
  { label: 'Gray', value: 'hsl(var(--muted))', preview: 'bg-muted' },
  { label: 'Red', value: 'hsl(0, 72%, 95%)', preview: 'bg-red-100' },
  { label: 'Orange', value: 'hsl(25, 95%, 93%)', preview: 'bg-orange-100' },
  { label: 'Yellow', value: 'hsl(48, 96%, 89%)', preview: 'bg-yellow-100' },
  { label: 'Green', value: 'hsl(142, 76%, 90%)', preview: 'bg-green-100' },
  { label: 'Blue', value: 'hsl(217, 91%, 93%)', preview: 'bg-blue-100' },
  { label: 'Purple', value: 'hsl(263, 70%, 93%)', preview: 'bg-purple-100' },
];

// Define valid "Turn into" targets - no text→image, no nonsensical transforms
const getValidTurnIntoOptions = (currentType: BlockType) => {
  // Text-based blocks can convert between each other
  const textBasedTypes: { type: BlockType; icon: any; label: string }[] = [
    { type: 'text', icon: Type, label: 'Text' },
    { type: 'heading1', icon: Heading1, label: 'Heading 1' },
    { type: 'heading2', icon: Heading2, label: 'Heading 2' },
    { type: 'heading3', icon: Heading3, label: 'Heading 3' },
    { type: 'quote', icon: Quote, label: 'Quote' },
    { type: 'bulleted_list', icon: List, label: 'Bulleted list' },
    { type: 'numbered_list', icon: ListOrdered, label: 'Numbered list' },
    { type: 'to_do', icon: CheckSquare, label: 'To-do list' },
    { type: 'toggle', icon: ToggleLeft, label: 'Toggle list' },
    { type: 'code', icon: Code, label: 'Code' },
    { type: 'callout', icon: MessageSquare, label: 'Callout' },
    { type: 'toggle_heading1', icon: Heading1, label: 'Toggle Heading 1' },
    { type: 'toggle_heading2', icon: Heading2, label: 'Toggle Heading 2' },
    { type: 'toggle_heading3', icon: Heading3, label: 'Toggle Heading 3' },
  ];

  // Image and page blocks can't be turned into text-based blocks and vice versa
  if (currentType === 'image' || currentType === 'page' || currentType === 'divider') {
    return [];
  }

  return textBasedTypes.filter(t => t.type !== currentType);
};

export function BlockOptionsMenu({ 
  block, 
  onChangeType, 
  onDelete, 
  onDuplicate,
  onMoveTo,
  onColorChange,
  onClose,
  pages,
}: BlockOptionsMenuProps) {
  const [activeSubmenu, setActiveSubmenu] = useState<'turnInto' | 'color' | 'moveTo' | null>(null);

  const turnIntoOptions = getValidTurnIntoOptions(block.type);

  const handleChangeType = (type: BlockType) => {
    onChangeType(type);
    onClose();
  };

  const createdAt = block.createdAt ? new Date(block.createdAt).toLocaleString() : 'Unknown';
  const now = new Date().toLocaleString();

  return (
    <div 
      className="absolute left-8 top-0 bg-popover border border-border rounded-xl shadow-xl py-1 z-50 min-w-[220px] animate-fade-in"
      onClick={e => e.stopPropagation()}
    >
      {/* Turn Into - only show if valid options exist */}
      {turnIntoOptions.length > 0 && (
        <div 
          className="relative"
          onMouseEnter={() => setActiveSubmenu('turnInto')}
          onMouseLeave={() => setActiveSubmenu(prev => prev === 'turnInto' ? null : prev)}
        >
          <button className="w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-[hsl(var(--notion-hover))] transition-colors">
            <div className="flex items-center gap-3">
              <RefreshCw className="w-4 h-4 text-muted-foreground" />
              <span>Turn into</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
          {activeSubmenu === 'turnInto' && (
            <div className="absolute left-full top-0 ml-1 bg-popover border border-border rounded-xl shadow-xl py-1 min-w-[200px] animate-fade-in max-h-[400px] overflow-y-auto">
              {turnIntoOptions.map(({ type, icon: Icon, label }) => (
                <button
                  key={type}
                  onClick={() => handleChangeType(type)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2 text-sm transition-colors",
                    block.type === type ? "bg-primary/10 text-primary" : "hover:bg-[hsl(var(--notion-hover))]"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Color */}
      {onColorChange && block.type !== 'image' && block.type !== 'divider' && (
        <div
          className="relative"
          onMouseEnter={() => setActiveSubmenu('color')}
          onMouseLeave={() => setActiveSubmenu(prev => prev === 'color' ? null : prev)}
        >
          <button className="w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-[hsl(var(--notion-hover))] transition-colors">
            <div className="flex items-center gap-3">
              <Palette className="w-4 h-4 text-muted-foreground" />
              <span>Color</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
          {activeSubmenu === 'color' && (
            <div className="absolute left-full top-0 ml-1 bg-popover border border-border rounded-xl shadow-xl py-1 min-w-[180px] animate-fade-in max-h-[400px] overflow-y-auto">
              <div className="px-3 py-1">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Text color</span>
              </div>
              {TEXT_COLORS.map(c => (
                <button
                  key={c.label + '-text'}
                  onClick={() => { onColorChange(c.value, block.backgroundColor); onClose(); }}
                  className="w-full flex items-center gap-3 px-3 py-1.5 text-sm hover:bg-[hsl(var(--notion-hover))] transition-colors"
                >
                  <div className={cn("w-4 h-4 rounded-full border border-border", c.value ? '' : 'bg-foreground')} style={c.value ? { backgroundColor: c.value } : {}} />
                  <span>{c.label}</span>
                </button>
              ))}
              <div className="mx-2 my-1 border-t border-border" />
              <div className="px-3 py-1">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Background</span>
              </div>
              {BG_COLORS.map(c => (
                <button
                  key={c.label + '-bg'}
                  onClick={() => { onColorChange(block.color, c.value); onClose(); }}
                  className="w-full flex items-center gap-3 px-3 py-1.5 text-sm hover:bg-[hsl(var(--notion-hover))] transition-colors"
                >
                  <div className={cn("w-4 h-4 rounded border border-border", c.value ? '' : 'bg-transparent')} style={c.value ? { backgroundColor: c.value } : {}} />
                  <span>{c.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="mx-2 my-1 border-t border-border" />

      {/* Duplicate */}
      {onDuplicate && (
        <button
          onClick={() => { onDuplicate(); onClose(); }}
          className="w-full flex items-center gap-3 px-3 py-2 text-sm hover:bg-[hsl(var(--notion-hover))] transition-colors"
        >
          <Copy className="w-4 h-4 text-muted-foreground" />
          <span>Duplicate</span>
        </button>
      )}

      {/* Move To */}
      {onMoveTo && pages && (
        <div
          className="relative"
          onMouseEnter={() => setActiveSubmenu('moveTo')}
          onMouseLeave={() => setActiveSubmenu(prev => prev === 'moveTo' ? null : prev)}
        >
          <button className="w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-[hsl(var(--notion-hover))] transition-colors">
            <div className="flex items-center gap-3">
              <ArrowRight className="w-4 h-4 text-muted-foreground" />
              <span>Move to</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
          {activeSubmenu === 'moveTo' && (
            <div className="absolute left-full top-0 ml-1 bg-popover border border-border rounded-xl shadow-xl py-1 min-w-[200px] animate-fade-in max-h-[300px] overflow-y-auto">
              {pages.length === 0 && (
                <div className="px-3 py-2 text-sm text-muted-foreground">No pages available</div>
              )}
              {pages.map(p => (
                <button
                  key={p.id}
                  onClick={() => { onMoveTo(p.id); onClose(); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-[hsl(var(--notion-hover))] transition-colors truncate"
                >
                  <span className="text-sm flex-shrink-0">{p.icon || '📄'}</span>
                  <span className="truncate">{p.title || 'Untitled'}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Delete */}
      <button
        onClick={() => { onDelete(); onClose(); }}
        className="w-full flex items-center gap-3 px-3 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors"
      >
        <Trash2 className="w-4 h-4" />
        <span>Delete</span>
      </button>

      <div className="mx-2 my-1 border-t border-border" />

      {/* Metadata */}
      <div className="px-3 py-2 text-xs text-muted-foreground space-y-0.5">
        <div>Created: {createdAt}</div>
        <div>Last edited: {now}</div>
      </div>
    </div>
  );
}
