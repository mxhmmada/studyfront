import { useState, useRef, useEffect } from 'react';
import { RefreshCw, Trash2, ImagePlus, Move } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CoverControlsProps {
  onReplace: () => void;
  onDelete: () => void;
  onAdd?: () => void;
  onReposition: (offsetY: number) => void;
  currentOffsetY: number;
  hasCover: boolean;
}

export function CoverControls({ 
  onReplace, 
  onDelete, 
  onAdd,
  onReposition,
  currentOffsetY,
  hasCover 
}: CoverControlsProps) {
  const [isRepositioning, setIsRepositioning] = useState(false);
  const [dragStartY, setDragStartY] = useState(0);
  const [initialOffset, setInitialOffset] = useState(0);

  useEffect(() => {
    if (!isRepositioning) return;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaY = e.clientY - dragStartY;
      // Clamp between -50 and 50 percent
      const newOffset = Math.max(-50, Math.min(50, initialOffset + deltaY * 0.5));
      onReposition(newOffset);
    };

    const handleMouseUp = () => {
      setIsRepositioning(false);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsRepositioning(false);
      }
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isRepositioning, dragStartY, initialOffset, onReposition]);

  const handleRepositionStart = (e: React.MouseEvent) => {
    e.preventDefault();
    setDragStartY(e.clientY);
    setInitialOffset(currentOffsetY);
    setIsRepositioning(true);
  };

  if (!hasCover) {
    return null;
  }

  return (
    <>
      {/* Control bar - visible on hover */}
      <div className="absolute top-3 right-3 flex items-center bg-background/90 rounded-md shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
        {onAdd && (
          <>
            <button
              onClick={onAdd}
              className="p-1.5 hover:bg-notion-hover transition-colors rounded-l-md"
              title="Add cover"
            >
              <ImagePlus className="w-4 h-4 text-muted-foreground" />
            </button>
            <div className="w-px h-4 bg-border" />
          </>
        )}
        
        <button
          onClick={onReplace}
          className={cn(
            "p-1.5 hover:bg-notion-hover transition-colors",
            !onAdd && "rounded-l-md"
          )}
          title="Replace cover"
        >
          <RefreshCw className="w-4 h-4 text-muted-foreground" />
        </button>
        
        <div className="w-px h-4 bg-border" />
        
        <button
          onMouseDown={handleRepositionStart}
          className={cn(
            "p-1.5 hover:bg-notion-hover transition-colors cursor-ns-resize",
            isRepositioning && "bg-notion-selected"
          )}
          title="Reposition cover"
        >
          <Move className="w-4 h-4 text-muted-foreground" />
        </button>
        
        <div className="w-px h-4 bg-border" />
        
        <button
          onClick={onDelete}
          className="p-1.5 hover:bg-destructive/10 transition-colors rounded-r-md"
          title="Delete cover"
        >
          <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
        </button>
      </div>

      {/* Reposition overlay */}
      {isRepositioning && (
        <div className="absolute inset-0 bg-background/20 cursor-ns-resize flex items-center justify-center">
          <div className="bg-background/90 px-3 py-1.5 rounded-md shadow-sm text-sm text-muted-foreground">
            Drag to reposition • Esc to cancel
          </div>
        </div>
      )}
    </>
  );
}
