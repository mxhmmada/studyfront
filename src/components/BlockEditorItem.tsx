import { useRef, useEffect, KeyboardEvent, forwardRef, useImperativeHandle, useState } from 'react';
import { GripVertical, Trash2, Plus, Image, Type, Heading1, Heading2, Heading3, Quote, Minus, MoreHorizontal } from 'lucide-react';
import { Block } from '@/types/models';
import { cn } from '@/lib/utils';
import { BlockOptionsMenu } from './BlockOptionsMenu';

interface BlockEditorItemProps {
  block: Block;
  index: number;
  onUpdate: (block: Block) => void;
  onDelete: () => void;
  onAddAfter: (type?: Block['type']) => void;
  onMergeWithPrevious?: () => void;
  onChangeType: (type: Block['type']) => void;
  dragHandleProps?: any;
  isDragging?: boolean;
  showPlaceholder?: boolean;
}

export interface BlockEditorItemRef {
  focus: (atEnd?: boolean) => void;
}

export const BlockEditorItem = forwardRef<BlockEditorItemRef, BlockEditorItemProps>(({
  block,
  index,
  onUpdate,
  onDelete,
  onAddAfter,
  onMergeWithPrevious,
  onChangeType,
  dragHandleProps,
  isDragging,
  showPlaceholder = false,
}, ref) => {
  const inputRef = useRef<HTMLTextAreaElement | HTMLInputElement>(null);
  const [showOptionsMenu, setShowOptionsMenu] = useState(false);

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

  // Auto-resize textarea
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
      onAddAfter('text');
    }
    
    if (e.key === 'Backspace' && block.content === '' && onMergeWithPrevious) {
      e.preventDefault();
      onMergeWithPrevious();
    }
  };

  const getPlaceholder = () => {
    if (!showPlaceholder) return '';
    
    switch (block.type) {
      case 'heading1': return 'Heading 1';
      case 'heading2': return 'Heading 2';
      case 'heading3': return 'Heading 3';
      case 'quote': return 'Quote';
      default: return 'Start writing...';
    }
  };

  const getTextStyles = () => {
    switch (block.type) {
      case 'heading1': return 'text-3xl font-bold';
      case 'heading2': return 'text-2xl font-semibold';
      case 'heading3': return 'text-xl font-medium';
      case 'quote': return 'text-base italic border-l-4 border-primary pl-4';
      default: return 'text-base';
    }
  };

  if (block.type === 'divider') {
    return (
      <div 
        className={cn(
          "block-wrapper group flex items-center gap-2 py-2",
          isDragging && "opacity-50"
        )}
      >
        <div 
          className="block-handle flex items-center gap-0.5"
          {...dragHandleProps}
        >
          <GripVertical className="w-4 h-4" />
        </div>
        <div className="flex-1 border-t border-notion-divider" />
        <button
          onClick={onDelete}
          className="opacity-0 group-hover:opacity-100 w-6 h-6 flex items-center justify-center rounded hover:bg-destructive/10 transition-opacity"
        >
          <Trash2 className="w-3.5 h-3.5 text-notion-icon hover:text-destructive" />
        </button>
      </div>
    );
  }

  if (block.type === 'image') {
    return (
      <div 
        className={cn(
          "block-wrapper group",
          isDragging && "opacity-50"
        )}
      >
        <div 
          className="block-handle"
          {...dragHandleProps}
        >
          <GripVertical className="w-4 h-4" />
        </div>
        {block.content ? (
          <div className="relative group/image">
            <img 
              src={block.content} 
              alt="Block image" 
              className="max-w-full rounded-lg"
            />
            <button
              onClick={onDelete}
              className="absolute top-2 right-2 opacity-0 group-hover/image:opacity-100 w-8 h-8 flex items-center justify-center rounded-lg bg-background/90 hover:bg-destructive/10 transition-opacity"
            >
              <Trash2 className="w-4 h-4 text-foreground hover:text-destructive" />
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-center h-32 bg-notion-hover rounded-lg border-2 border-dashed border-notion-divider">
            <div className="text-center">
              <Image className="w-8 h-8 mx-auto mb-2 text-notion-icon" />
              <p className="text-sm text-muted-foreground">Paste an image or drag here</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div 
      className={cn(
        "block-wrapper group flex items-start gap-1",
        isDragging && "opacity-50"
      )}
    >
      {/* Drag handle and options button */}
      <div 
        className="block-handle flex items-center gap-0.5 pt-1"
      >
        {/* Options button */}
        <div className="relative">
          <button
            onClick={() => setShowOptionsMenu(!showOptionsMenu)}
            className="w-5 h-5 flex items-center justify-center rounded hover:bg-notion-hover transition-colors"
          >
            <MoreHorizontal className="w-3.5 h-3.5" />
          </button>
          
          {showOptionsMenu && (
            <>
              <div 
                className="fixed inset-0 z-40" 
                onClick={() => setShowOptionsMenu(false)} 
              />
              <BlockOptionsMenu
                block={block}
                onChangeType={onChangeType}
                onDelete={onDelete}
                onClose={() => setShowOptionsMenu(false)}
              />
            </>
          )}
        </div>
        
        {/* Drag handle */}
        <div {...dragHandleProps} className="cursor-grab">
          <GripVertical className="w-4 h-4" />
        </div>
      </div>
      
      <textarea
        ref={inputRef as any}
        value={block.content}
        onChange={(e) => onUpdate({ ...block, content: e.target.value })}
        onKeyDown={handleKeyDown}
        placeholder={getPlaceholder()}
        className={cn(
          "block-content flex-1 resize-none bg-transparent",
          getTextStyles()
        )}
        rows={1}
      />
    </div>
  );
});

BlockEditorItem.displayName = 'BlockEditorItem';

interface BlockTypeMenuProps {
  onSelect: (type: Block['type']) => void;
  onClose: () => void;
}

export function BlockTypeMenu({ onSelect, onClose }: BlockTypeMenuProps) {
  const blockTypes = [
    { type: 'text' as const, icon: Type, label: 'Text' },
    { type: 'heading1' as const, icon: Heading1, label: 'Heading 1' },
    { type: 'heading2' as const, icon: Heading2, label: 'Heading 2' },
    { type: 'heading3' as const, icon: Heading3, label: 'Heading 3' },
    { type: 'quote' as const, icon: Quote, label: 'Quote' },
    { type: 'divider' as const, icon: Minus, label: 'Divider' },
    { type: 'image' as const, icon: Image, label: 'Image' },
  ];

  return (
    <div className="absolute left-0 top-full mt-1 bg-popover border border-border rounded-lg shadow-lg py-1 z-50 min-w-[160px] animate-fade-in">
      {blockTypes.map(({ type, icon: Icon, label }) => (
        <button
          key={type}
          onClick={() => {
            onSelect(type);
            onClose();
          }}
          className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-notion-hover transition-colors"
        >
          <Icon className="w-4 h-4 text-notion-icon" />
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
}
