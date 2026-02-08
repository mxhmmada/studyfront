import { useRef, useEffect, KeyboardEvent, forwardRef, useImperativeHandle, useState } from 'react';
import { GripVertical, Trash2, Plus, Type, Heading1, Heading2, Heading3, Quote, Minus, Pencil, FileText, Image as ImageIcon, List, ListOrdered, Code, CheckSquare, ChevronRight, MessageSquare, Calculator, ToggleLeft } from 'lucide-react';
import { Block, BlockType, Page } from '@/types/models';
import { cn } from '@/lib/utils';
import { BlockOptionsMenu } from './BlockOptionsMenu';
import { ImageBlockEditor } from './ImageBlockEditor';
import { v4 as uuidv4 } from 'uuid';

interface BlockEditorItemProps {
  block: Block;
  index: number;
  onUpdate: (block: Block) => void;
  onDelete: () => void;
  onAddAfter: (type?: BlockType) => void;
  onMergeWithPrevious?: () => void;
  onChangeType: (type: BlockType) => void;
  onNavigateToPage?: (pageId: string) => void;
  onSelect?: (blockId: string, addToSelection?: boolean) => void;
  onDuplicate?: () => void;
  onMoveTo?: (pageId: string) => void;
  isSelected?: boolean;
  pages?: Page[];
  dragHandleProps?: any;
  isDragging?: boolean;
  showPlaceholder?: boolean;
}

export interface BlockEditorItemRef {
  focus: (atEnd?: boolean) => void;
}

const MARKDOWN_SHORTCUTS: Record<string, BlockType> = {
  '# ': 'heading1',
  '## ': 'heading2',
  '### ': 'heading3',
  '> ': 'quote',
  '---': 'divider',
  '- ': 'bulleted_list',
  '* ': 'bulleted_list',
  '1. ': 'numbered_list',
  '[] ': 'to_do',
  '[ ] ': 'to_do',
  '```': 'code',
  '> ! ': 'callout',
  '::: ': 'callout',
  '$$ ': 'equation',
};

export const BlockEditorItem = forwardRef<BlockEditorItemRef, BlockEditorItemProps>(({
  block,
  index,
  onUpdate,
  onDelete,
  onAddAfter,
  onMergeWithPrevious,
  onChangeType,
  onNavigateToPage,
  onSelect,
  onDuplicate,
  onMoveTo,
  isSelected = false,
  pages,
  dragHandleProps,
  isDragging,
  showPlaceholder = false,
}, ref) => {
  const inputRef = useRef<HTMLTextAreaElement | HTMLInputElement>(null);
  const [showOptionsMenu, setShowOptionsMenu] = useState(false);

  const handleHandleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect?.(block.id, e.shiftKey || e.metaKey || e.ctrlKey);
  };

  useImperativeHandle(ref, () => ({
    focus: (atEnd = false) => {
      if (inputRef.current) {
        inputRef.current.focus();
        if (atEnd && inputRef.current instanceof HTMLTextAreaElement) {
          const len = inputRef.current.value.length;
          inputRef.current.setSelectionRange(len, len);
        }
      }
    }
  }));

  useEffect(() => {
    if (inputRef.current && block.type !== 'image' && block.type !== 'divider') {
      const el = inputRef.current as HTMLTextAreaElement;
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight}px`;
    }
  }, [block.content, block.type]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      // For list-type blocks, continue with same type if content exists
      const listTypes: BlockType[] = ['bulleted_list', 'numbered_list', 'to_do'];
      if (listTypes.includes(block.type) && block.content !== '') {
        onAddAfter(block.type);
      } else if (listTypes.includes(block.type) && block.content === '') {
        // Empty list item → convert to text
        onChangeType('text');
      } else {
        onAddAfter('text');
      }
    }
    
    if (e.key === 'Backspace' && block.content === '' && onMergeWithPrevious) {
      e.preventDefault();
      onMergeWithPrevious();
    }

    // Tab for toggle children (future)
    if (e.key === 'Tab') {
      e.preventDefault();
    }
  };

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = e.target.value;

    // Only apply markdown shortcuts on text blocks
    if (block.type === 'text') {
      for (const [prefix, targetType] of Object.entries(MARKDOWN_SHORTCUTS)) {
        if (newContent === prefix || (prefix === '---' && newContent === '---')) {
          onChangeType(targetType);
          onUpdate({ ...block, content: '' });
          return;
        }
      }
    }

    onUpdate({ ...block, content: newContent });
  };

  const handleColorChange = (color: string | undefined, bg: string | undefined) => {
    onUpdate({ ...block, color, backgroundColor: bg });
  };

  const getPlaceholder = () => {
    if (!showPlaceholder) return '';
    switch (block.type) {
      case 'heading1': return 'Heading 1';
      case 'heading2': return 'Heading 2';
      case 'heading3': return 'Heading 3';
      case 'quote': return 'Quote';
      case 'bulleted_list': return 'List item';
      case 'numbered_list': return 'List item';
      case 'to_do': return 'To-do';
      case 'toggle': case 'toggle_heading1': case 'toggle_heading2': case 'toggle_heading3': return 'Toggle';
      case 'code': return 'Code';
      case 'callout': return 'Callout';
      case 'equation': return 'Equation (LaTeX)';
      default: return "Type '/' for commands, or start writing...";
    }
  };

  const getTextStyles = () => {
    switch (block.type) {
      case 'heading1': case 'toggle_heading1': return 'text-3xl font-bold';
      case 'heading2': case 'toggle_heading2': return 'text-2xl font-semibold';
      case 'heading3': case 'toggle_heading3': return 'text-xl font-medium';
      case 'quote': return 'text-base italic';
      case 'code': return 'text-sm font-mono bg-muted px-3 py-2 rounded-md';
      case 'equation': return 'text-base font-mono text-center';
      default: return 'text-base';
    }
  };

  const blockStyle: React.CSSProperties = {};
  if (block.color) blockStyle.color = block.color;
  if (block.backgroundColor) blockStyle.backgroundColor = block.backgroundColor;

  const renderOptionsMenu = () => (
    showOptionsMenu && (
      <>
        <div className="fixed inset-0 z-40" onClick={() => setShowOptionsMenu(false)} />
        <BlockOptionsMenu
          block={block}
          onChangeType={onChangeType}
          onDelete={onDelete}
          onDuplicate={onDuplicate}
          onMoveTo={onMoveTo}
          onColorChange={handleColorChange}
          onClose={() => setShowOptionsMenu(false)}
          pages={pages}
        />
      </>
    )
  );

  const renderHandle = () => (
    <div className="block-handle">
      <div className="relative">
        <button onClick={() => setShowOptionsMenu(!showOptionsMenu)} className="w-5 h-5 flex items-center justify-center rounded hover:bg-[hsl(var(--notion-hover))] transition-colors">
          <Pencil className="w-3.5 h-3.5" />
        </button>
        {renderOptionsMenu()}
      </div>
      <div {...dragHandleProps} className="cursor-grab" onClick={handleHandleClick}>
        <GripVertical className="w-4 h-4" />
      </div>
    </div>
  );

  // --- DIVIDER ---
  if (block.type === 'divider') {
    return (
      <div data-block-id={block.id} className={cn("block-wrapper group", isDragging && "opacity-50", isSelected && "block-selected")}>
        {renderHandle()}
        <div className="border-t border-[hsl(var(--notion-divider))]" />
      </div>
    );
  }

  // --- IMAGE ---
  if (block.type === 'image') {
    return (
      <div data-block-id={block.id} className={cn("block-wrapper group", isDragging && "opacity-50", isSelected && "block-selected")}>
        {renderHandle()}
        <ImageBlockEditor block={block} onUpdate={onUpdate} onDelete={onDelete} />
      </div>
    );
  }

  // --- PAGE BLOCK ---
  if (block.type === 'page') {
    const linkedPage = pages?.find(p => p.id === block.content);
    return (
      <div data-block-id={block.id} className={cn("block-wrapper group", isDragging && "opacity-50", isSelected && "block-selected")}>
        {renderHandle()}
        <button
          onClick={() => linkedPage && onNavigateToPage?.(linkedPage.id)}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-md bg-muted/50 hover:bg-[hsl(var(--notion-hover))] border border-border transition-colors text-left group/page"
        >
          <span className="text-xl flex-shrink-0">{linkedPage?.icon || '📄'}</span>
          <span className="flex-1 text-sm font-medium truncate">{linkedPage?.title || 'Untitled'}</span>
          <FileText className="w-4 h-4 text-muted-foreground opacity-0 group-hover/page:opacity-100 transition-opacity" />
        </button>
      </div>
    );
  }

  // --- QUOTE ---
  if (block.type === 'quote') {
    return (
      <div data-block-id={block.id} className={cn("block-wrapper group", isDragging && "opacity-50", isSelected && "block-selected")} style={blockStyle}>
        {renderHandle()}
        <div className="flex border-l-4 border-primary pl-4">
          <textarea
            ref={inputRef as any}
            value={block.content}
            onChange={handleContentChange}
            onKeyDown={handleKeyDown}
            placeholder={getPlaceholder()}
            className="block-content resize-none bg-transparent text-base italic"
            rows={1}
          />
        </div>
      </div>
    );
  }

  // --- TO-DO ---
  if (block.type === 'to_do') {
    return (
      <div data-block-id={block.id} className={cn("block-wrapper group", isDragging && "opacity-50", isSelected && "block-selected")} style={blockStyle}>
        {renderHandle()}
        <div className="flex items-start gap-2">
          <button
            onClick={() => onUpdate({ ...block, checked: !block.checked })}
            className={cn(
              "mt-1 w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center transition-colors",
              block.checked 
                ? "bg-primary border-primary text-primary-foreground" 
                : "border-border hover:border-primary"
            )}
          >
            {block.checked && <span className="text-xs">✓</span>}
          </button>
          <textarea
            ref={inputRef as any}
            value={block.content}
            onChange={handleContentChange}
            onKeyDown={handleKeyDown}
            placeholder={getPlaceholder()}
            className={cn("block-content resize-none bg-transparent text-base flex-1", block.checked && "line-through text-muted-foreground")}
            rows={1}
          />
        </div>
      </div>
    );
  }

  // --- BULLETED LIST ---
  if (block.type === 'bulleted_list') {
    return (
      <div data-block-id={block.id} className={cn("block-wrapper group", isDragging && "opacity-50", isSelected && "block-selected")} style={blockStyle}>
        {renderHandle()}
        <div className="flex items-start gap-2">
          <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-foreground flex-shrink-0" />
          <textarea
            ref={inputRef as any}
            value={block.content}
            onChange={handleContentChange}
            onKeyDown={handleKeyDown}
            placeholder={getPlaceholder()}
            className="block-content resize-none bg-transparent text-base flex-1"
            rows={1}
          />
        </div>
      </div>
    );
  }

  // --- NUMBERED LIST ---
  if (block.type === 'numbered_list') {
    return (
      <div data-block-id={block.id} className={cn("block-wrapper group", isDragging && "opacity-50", isSelected && "block-selected")} style={blockStyle}>
        {renderHandle()}
        <div className="flex items-start gap-2">
          <span className="mt-0.5 text-sm text-muted-foreground flex-shrink-0 w-5 text-right">{(index + 1)}.</span>
          <textarea
            ref={inputRef as any}
            value={block.content}
            onChange={handleContentChange}
            onKeyDown={handleKeyDown}
            placeholder={getPlaceholder()}
            className="block-content resize-none bg-transparent text-base flex-1"
            rows={1}
          />
        </div>
      </div>
    );
  }

  // --- TOGGLE / TOGGLE HEADINGS ---
  if (block.type === 'toggle' || block.type === 'toggle_heading1' || block.type === 'toggle_heading2' || block.type === 'toggle_heading3') {
    return (
      <div data-block-id={block.id} className={cn("block-wrapper group", isDragging && "opacity-50", isSelected && "block-selected")} style={blockStyle}>
        {renderHandle()}
        <div>
          <div className="flex items-start gap-1">
            <button
              onClick={() => onUpdate({ ...block, collapsed: !block.collapsed })}
              className="mt-1 w-5 h-5 flex items-center justify-center rounded hover:bg-[hsl(var(--notion-hover))] transition-transform flex-shrink-0"
            >
              <ChevronRight className={cn("w-4 h-4 transition-transform", !block.collapsed && "rotate-90")} />
            </button>
            <textarea
              ref={inputRef as any}
              value={block.content}
              onChange={handleContentChange}
              onKeyDown={handleKeyDown}
              placeholder={getPlaceholder()}
              className={cn("block-content resize-none bg-transparent flex-1", getTextStyles())}
              rows={1}
            />
          </div>
          {!block.collapsed && (
            <div className="ml-6 pl-2 border-l border-border mt-1">
              {(!block.children || block.children.length === 0) && (
                <p className="text-sm text-muted-foreground py-1">Empty toggle. Click to add content.</p>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // --- CALLOUT ---
  if (block.type === 'callout') {
    return (
      <div data-block-id={block.id} className={cn("block-wrapper group", isDragging && "opacity-50", isSelected && "block-selected")} style={blockStyle}>
        {renderHandle()}
        <div className="flex gap-3 p-3 bg-muted rounded-lg border border-border">
          <span className="text-xl flex-shrink-0">💡</span>
          <textarea
            ref={inputRef as any}
            value={block.content}
            onChange={handleContentChange}
            onKeyDown={handleKeyDown}
            placeholder={getPlaceholder()}
            className="block-content resize-none bg-transparent text-base flex-1"
            rows={1}
          />
        </div>
      </div>
    );
  }

  // --- CODE ---
  if (block.type === 'code') {
    return (
      <div data-block-id={block.id} className={cn("block-wrapper group", isDragging && "opacity-50", isSelected && "block-selected")} style={blockStyle}>
        {renderHandle()}
        <div className="bg-muted rounded-lg border border-border overflow-hidden">
          <div className="flex items-center justify-between px-3 py-1.5 border-b border-border">
            <span className="text-xs text-muted-foreground">{block.language || 'plain text'}</span>
          </div>
          <textarea
            ref={inputRef as any}
            value={block.content}
            onChange={handleContentChange}
            onKeyDown={(e) => {
              // Allow Enter in code blocks for newlines
              if (e.key === 'Backspace' && block.content === '' && onMergeWithPrevious) {
                e.preventDefault();
                onMergeWithPrevious();
              }
            }}
            placeholder={getPlaceholder()}
            className="block-content resize-none bg-transparent text-sm font-mono px-3 py-2 w-full"
            rows={3}
          />
        </div>
      </div>
    );
  }

  // --- EQUATION ---
  if (block.type === 'equation') {
    return (
      <div data-block-id={block.id} className={cn("block-wrapper group", isDragging && "opacity-50", isSelected && "block-selected")} style={blockStyle}>
        {renderHandle()}
        <div className="bg-muted/50 rounded-lg p-3 text-center border border-border">
          <textarea
            ref={inputRef as any}
            value={block.content}
            onChange={handleContentChange}
            onKeyDown={handleKeyDown}
            placeholder={getPlaceholder()}
            className="block-content resize-none bg-transparent text-base font-mono text-center w-full"
            rows={1}
          />
        </div>
      </div>
    );
  }

  // --- DEFAULT TEXT / HEADINGS ---
  return (
    <div data-block-id={block.id} className={cn("block-wrapper group", isDragging && "opacity-50", isSelected && "block-selected")} style={blockStyle}>
      {renderHandle()}
      <textarea
        ref={inputRef as any}
        value={block.content}
        onChange={handleContentChange}
        onKeyDown={handleKeyDown}
        placeholder={getPlaceholder()}
        className={cn("block-content resize-none bg-transparent", getTextStyles())}
        rows={1}
      />
    </div>
  );
});

BlockEditorItem.displayName = 'BlockEditorItem';

// --- BLOCK TYPE MENU ---
interface BlockTypeMenuProps {
  onSelect: (type: BlockType) => void;
  onClose: () => void;
}

export function BlockTypeMenu({ onSelect, onClose }: BlockTypeMenuProps) {
  const blockTypes: { type: BlockType; icon: any; label: string; section: string }[] = [
    { type: 'text', icon: Type, label: 'Text', section: 'Basic' },
    { type: 'heading1', icon: Heading1, label: 'Heading 1', section: 'Basic' },
    { type: 'heading2', icon: Heading2, label: 'Heading 2', section: 'Basic' },
    { type: 'heading3', icon: Heading3, label: 'Heading 3', section: 'Basic' },
    { type: 'page', icon: FileText, label: 'Page', section: 'Basic' },
    { type: 'bulleted_list', icon: List, label: 'Bulleted list', section: 'Lists' },
    { type: 'numbered_list', icon: ListOrdered, label: 'Numbered list', section: 'Lists' },
    { type: 'to_do', icon: CheckSquare, label: 'To-do list', section: 'Lists' },
    { type: 'toggle', icon: ToggleLeft, label: 'Toggle list', section: 'Lists' },
    { type: 'code', icon: Code, label: 'Code', section: 'Advanced' },
    { type: 'quote', icon: Quote, label: 'Quote', section: 'Advanced' },
    { type: 'callout', icon: MessageSquare, label: 'Callout', section: 'Advanced' },
    { type: 'equation', icon: Calculator, label: 'Block equation', section: 'Advanced' },
    { type: 'divider', icon: Minus, label: 'Divider', section: 'Advanced' },
    { type: 'image', icon: ImageIcon, label: 'Image', section: 'Media' },
    { type: 'toggle_heading1', icon: Heading1, label: 'Toggle Heading 1', section: 'Toggle' },
    { type: 'toggle_heading2', icon: Heading2, label: 'Toggle Heading 2', section: 'Toggle' },
    { type: 'toggle_heading3', icon: Heading3, label: 'Toggle Heading 3', section: 'Toggle' },
  ];

  const sections = ['Basic', 'Lists', 'Advanced', 'Media', 'Toggle'];

  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div className="absolute left-0 top-full mt-1 bg-popover border border-border rounded-lg shadow-lg py-1 z-50 min-w-[220px] max-h-[400px] overflow-y-auto animate-fade-in">
        {sections.map(section => {
          const items = blockTypes.filter(b => b.section === section);
          if (items.length === 0) return null;
          return (
            <div key={section}>
              <div className="px-3 py-1">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{section}</span>
              </div>
              {items.map(({ type, icon: Icon, label }) => (
                <button
                  key={type}
                  onClick={() => { onSelect(type); onClose(); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-[hsl(var(--notion-hover))] transition-colors"
                >
                  <Icon className="w-4 h-4 text-[hsl(var(--notion-icon))]" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          );
        })}
      </div>
    </>
  );
}
