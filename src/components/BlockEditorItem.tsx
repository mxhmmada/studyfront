import { useRef, useEffect, KeyboardEvent, forwardRef, useImperativeHandle, useState } from 'react';
import { GripVertical, Trash2, Plus, Image, Type, Heading1, Heading2, Heading3, Quote, Minus, Pencil, Upload, FileText } from 'lucide-react';
import { Block, Page } from '@/types/models';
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
  onNavigateToPage?: (pageId: string) => void;
  pages?: Page[];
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
  onNavigateToPage,
  pages,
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
          "block-wrapper group flex items-center gap-2 py-2 pl-8",
          isDragging && "opacity-50"
        )}
      >
        <div className="block-handle flex items-center gap-0.5">
          <div {...dragHandleProps} className="cursor-grab">
            <GripVertical className="w-4 h-4" />
          </div>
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
    const fileInputId = `image-upload-${block.id}`;
    
    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          onUpdate({ ...block, content: event.target?.result as string });
        };
        reader.readAsDataURL(file);
      }
    };

    const handleDrop = (e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          onUpdate({ ...block, content: event.target?.result as string });
        };
        reader.readAsDataURL(file);
      }
    };

    const handleDragOver = (e: React.DragEvent) => {
      e.preventDefault();
    };
    
    return (
      <div 
        className={cn(
          "block-wrapper group flex items-start gap-2 pl-8",
          isDragging && "opacity-50"
        )}
      >
        {/* Drag handle and options */}
        <div className="block-handle flex items-center gap-0.5 pt-2">
          <div className="relative">
            <button
              onClick={() => setShowOptionsMenu(!showOptionsMenu)}
              className="w-5 h-5 flex items-center justify-center rounded hover:bg-notion-hover transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" />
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
          
          <div {...dragHandleProps} className="cursor-grab">
            <GripVertical className="w-4 h-4" />
          </div>
        </div>

        <div className="flex-1">
          {block.content ? (
            <div className="relative group/image">
              <img 
                src={block.content} 
                alt="Block image" 
                className="max-w-full rounded-lg"
              />
              {/* Image controls on hover */}
              <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover/image:opacity-100 transition-opacity">
                <label 
                  htmlFor={fileInputId}
                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-background/90 hover:bg-notion-hover cursor-pointer transition-colors"
                >
                  <Upload className="w-4 h-4 text-foreground" />
                </label>
                <button
                  onClick={onDelete}
                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-background/90 hover:bg-destructive/10 transition-colors"
                >
                  <Trash2 className="w-4 h-4 text-foreground hover:text-destructive" />
                </button>
              </div>
              <input
                id={fileInputId}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </div>
          ) : (
            <div 
              className="flex flex-col items-center justify-center h-32 bg-notion-hover rounded-lg border-2 border-dashed border-notion-divider cursor-pointer hover:border-primary/50 transition-colors"
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onClick={() => document.getElementById(fileInputId)?.click()}
            >
              <Image className="w-8 h-8 mb-2 text-notion-icon" />
              <p className="text-sm text-muted-foreground">Click to upload or drag image here</p>
              <input
                id={fileInputId}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </div>
          )}
        </div>
      </div>
    );
  }

  // Page block type
  if (block.type === 'page') {
    const linkedPage = pages?.find(p => p.id === block.content);
    
    return (
      <div 
        className={cn(
          "block-wrapper group flex items-start gap-2 pl-8",
          isDragging && "opacity-50"
        )}
      >
        {/* Drag handle and options button */}
        <div className="block-handle flex items-center gap-0.5 pt-2">
          <div className="relative">
            <button
              onClick={() => setShowOptionsMenu(!showOptionsMenu)}
              className="w-5 h-5 flex items-center justify-center rounded hover:bg-notion-hover transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" />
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
          
          <div {...dragHandleProps} className="cursor-grab">
            <GripVertical className="w-4 h-4" />
          </div>
        </div>
        
        <button
          onClick={() => linkedPage && onNavigateToPage?.(linkedPage.id)}
          className="flex-1 flex items-center gap-3 px-3 py-2 rounded-md bg-muted/50 hover:bg-notion-hover border border-border transition-colors text-left group/page"
        >
          <span className="text-xl flex-shrink-0">{linkedPage?.icon || '📄'}</span>
          <span className="flex-1 text-sm font-medium truncate">
            {linkedPage?.title || 'Untitled'}
          </span>
          <FileText className="w-4 h-4 text-muted-foreground opacity-0 group-hover/page:opacity-100 transition-opacity" />
        </button>
      </div>
    );
  }

  return (
    <div 
      className={cn(
        "block-wrapper group flex items-start gap-2 pl-8",
        isDragging && "opacity-50"
      )}
    >
      {/* Drag handle and options button */}
      <div className="block-handle flex items-center gap-0.5 pt-1">
        {/* Options button */}
        <div className="relative">
          <button
            onClick={() => setShowOptionsMenu(!showOptionsMenu)}
            className="w-5 h-5 flex items-center justify-center rounded hover:bg-notion-hover transition-colors"
          >
            <Pencil className="w-3.5 h-3.5" />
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
    { type: 'page' as const, icon: FileText, label: 'Page' },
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
