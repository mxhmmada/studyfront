import { useState, useRef, useEffect } from 'react';
import { Image, Upload, Trash2, Crop, Move } from 'lucide-react';
import { Block } from '@/types/models';
import { cn } from '@/lib/utils';

interface ImageBlockEditorProps {
  block: Block;
  onUpdate: (block: Block) => void;
  onDelete: () => void;
}

export function ImageBlockEditor({ block, onUpdate, onDelete }: ImageBlockEditorProps) {
  const [isCropping, setIsCropping] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [cropOffset, setCropOffset] = useState({ x: 0, y: 0 });
  const [imageWidth, setImageWidth] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const fileInputId = `image-upload-${block.id}`;

  // Parse stored metadata
  useEffect(() => {
    if (block.metadata) {
      const meta = typeof block.metadata === 'string' ? JSON.parse(block.metadata) : block.metadata;
      if (meta.cropOffset) setCropOffset(meta.cropOffset);
      if (meta.width) setImageWidth(meta.width);
    }
  }, [block.metadata]);

  const saveMetadata = (updates: { cropOffset?: { x: number; y: number }; width?: number }) => {
    const currentMeta = block.metadata 
      ? (typeof block.metadata === 'string' ? JSON.parse(block.metadata) : block.metadata)
      : {};
    const newMeta = { ...currentMeta, ...updates };
    onUpdate({ ...block, metadata: JSON.stringify(newMeta) });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        onUpdate({ ...block, content: event.target?.result as string });
        setCropOffset({ x: 0, y: 0 });
        setImageWidth(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        onUpdate({ ...block, content: event.target?.result as string });
        setCropOffset({ x: 0, y: 0 });
        setImageWidth(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  // Crop mode handlers
  const handleCropMouseDown = (e: React.MouseEvent) => {
    if (!isCropping) return;
    e.preventDefault();
    const startX = e.clientX;
    const startY = e.clientY;
    const startOffset = { ...cropOffset };

    const handleMouseMove = (moveE: MouseEvent) => {
      const deltaX = moveE.clientX - startX;
      const deltaY = moveE.clientY - startY;
      setCropOffset({
        x: Math.max(-50, Math.min(50, startOffset.x + deltaX * 0.2)),
        y: Math.max(-50, Math.min(50, startOffset.y + deltaY * 0.2)),
      });
    };

    const handleMouseUp = () => {
      saveMetadata({ cropOffset });
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  // Resize handlers
  const handleResizeMouseDown = (e: React.MouseEvent, direction: 'left' | 'right') => {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startWidth = containerRef.current?.offsetWidth || 400;

    const handleMouseMove = (moveE: MouseEvent) => {
      const deltaX = direction === 'right' 
        ? moveE.clientX - startX 
        : startX - moveE.clientX;
      const newWidth = Math.max(100, Math.min(800, startWidth + deltaX));
      setImageWidth(newWidth);
    };

    const handleMouseUp = () => {
      if (imageWidth) saveMetadata({ width: imageWidth });
      setIsResizing(false);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    setIsResizing(true);
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  const exitCropMode = () => {
    setIsCropping(false);
    saveMetadata({ cropOffset });
  };

  useEffect(() => {
    if (!isCropping) return;
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') exitCropMode();
    };
    
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        exitCropMode();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isCropping, cropOffset]);

  if (!block.content) {
    return (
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
    );
  }

  return (
    <div 
      ref={containerRef}
      className={cn(
        "relative group/image",
        isCropping && "cursor-move"
      )}
      style={{ width: imageWidth ? `${imageWidth}px` : 'auto', maxWidth: '100%' }}
    >
      <div className="overflow-hidden rounded-lg">
        <img 
          ref={imageRef}
          src={block.content} 
          alt="Block image" 
          className={cn(
            "w-full rounded-lg transition-transform",
            isCropping && "ring-2 ring-primary"
          )}
          style={{ 
            objectPosition: `${50 + cropOffset.x}% ${50 + cropOffset.y}%`,
            objectFit: 'cover'
          }}
          onMouseDown={handleCropMouseDown}
          draggable={false}
        />
      </div>

      {/* Resize handles */}
      <div
        className="absolute left-0 top-0 bottom-0 w-2 cursor-ew-resize opacity-0 group-hover/image:opacity-100 hover:bg-primary/20 transition-opacity"
        onMouseDown={(e) => handleResizeMouseDown(e, 'left')}
      />
      <div
        className="absolute right-0 top-0 bottom-0 w-2 cursor-ew-resize opacity-0 group-hover/image:opacity-100 hover:bg-primary/20 transition-opacity"
        onMouseDown={(e) => handleResizeMouseDown(e, 'right')}
      />

      {/* Image controls */}
      <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover/image:opacity-100 transition-opacity">
        <button
          onClick={() => setIsCropping(!isCropping)}
          className={cn(
            "w-8 h-8 flex items-center justify-center rounded-lg transition-colors",
            isCropping 
              ? "bg-primary text-primary-foreground" 
              : "bg-background/90 hover:bg-notion-hover"
          )}
          title="Crop/Reposition"
        >
          <Crop className="w-4 h-4" />
        </button>
        <label 
          htmlFor={fileInputId}
          className="w-8 h-8 flex items-center justify-center rounded-lg bg-background/90 hover:bg-notion-hover cursor-pointer transition-colors"
          title="Replace image"
        >
          <Upload className="w-4 h-4 text-foreground" />
        </label>
        <button
          onClick={onDelete}
          className="w-8 h-8 flex items-center justify-center rounded-lg bg-background/90 hover:bg-destructive/10 transition-colors"
          title="Delete image"
        >
          <Trash2 className="w-4 h-4 text-foreground hover:text-destructive" />
        </button>
      </div>

      {/* Crop mode indicator */}
      {isCropping && (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 bg-background/90 rounded-full text-xs text-muted-foreground flex items-center gap-2">
          <Move className="w-3 h-3" />
          Drag to reposition • Esc to exit
        </div>
      )}

      <input
        id={fileInputId}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        className="hidden"
      />
    </div>
  );
}
