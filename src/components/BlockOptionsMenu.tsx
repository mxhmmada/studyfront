import { Type, Heading1, Heading2, Heading3, Quote, Trash2, MoveRight } from 'lucide-react';
import { Block } from '@/types/models';
import { cn } from '@/lib/utils';

interface BlockOptionsMenuProps {
  block: Block;
  onChangeType: (type: Block['type']) => void;
  onDelete: () => void;
  onMoveToPage?: () => void;
  onClose: () => void;
}

export function BlockOptionsMenu({ 
  block, 
  onChangeType, 
  onDelete, 
  onMoveToPage,
  onClose 
}: BlockOptionsMenuProps) {
  const typeOptions = [
    { type: 'text' as const, icon: Type, label: 'Text' },
    { type: 'heading1' as const, icon: Heading1, label: 'Heading 1' },
    { type: 'heading2' as const, icon: Heading2, label: 'Heading 2' },
    { type: 'heading3' as const, icon: Heading3, label: 'Heading 3' },
    { type: 'quote' as const, icon: Quote, label: 'Quote' },
  ];

  const handleChangeType = (type: Block['type']) => {
    onChangeType(type);
    onClose();
  };

  return (
    <div 
      className="absolute left-0 top-full mt-1 bg-popover border border-border rounded-xl shadow-xl py-1 z-50 min-w-[200px] animate-fade-in"
      onClick={e => e.stopPropagation()}
    >
      {/* Move to page (placeholder for future) */}
      {onMoveToPage && (
        <>
          <button
            onClick={() => {
              onMoveToPage();
              onClose();
            }}
            className="w-full flex items-center gap-3 px-3 py-2 text-sm hover:bg-notion-hover transition-colors"
          >
            <MoveRight className="w-4 h-4 text-muted-foreground" />
            <span>Move to...</span>
          </button>
          <div className="mx-2 my-1 border-t border-border" />
        </>
      )}

      {/* Turn into section */}
      <div className="px-3 py-1">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          Turn into
        </span>
      </div>
      
      {typeOptions.map(({ type, icon: Icon, label }) => (
        <button
          key={type}
          onClick={() => handleChangeType(type)}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2 text-sm transition-colors",
            block.type === type 
              ? "bg-primary/10 text-primary" 
              : "hover:bg-notion-hover"
          )}
        >
          <Icon className="w-4 h-4" />
          <span>{label}</span>
          {block.type === type && (
            <span className="ml-auto text-xs text-muted-foreground">Current</span>
          )}
        </button>
      ))}

      <div className="mx-2 my-1 border-t border-border" />

      {/* Delete */}
      <button
        onClick={() => {
          onDelete();
          onClose();
        }}
        className="w-full flex items-center gap-3 px-3 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors"
      >
        <Trash2 className="w-4 h-4" />
        <span>Delete</span>
      </button>
    </div>
  );
}
