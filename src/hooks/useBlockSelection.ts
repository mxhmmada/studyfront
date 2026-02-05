import { useState, useCallback, useEffect, RefObject } from 'react';

export interface SelectionRect {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

export function useBlockSelection(containerRef: RefObject<HTMLDivElement>) {
  const [selectedBlockIds, setSelectedBlockIds] = useState<Set<string>>(new Set());
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectionRect, setSelectionRect] = useState<SelectionRect | null>(null);

  const selectBlock = useCallback((blockId: string, addToSelection = false) => {
    setSelectedBlockIds(prev => {
      if (addToSelection) {
        const newSet = new Set(prev);
        if (newSet.has(blockId)) {
          newSet.delete(blockId);
        } else {
          newSet.add(blockId);
        }
        return newSet;
      }
      return new Set([blockId]);
    });
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedBlockIds(new Set());
  }, []);

  const isBlockSelected = useCallback((blockId: string) => {
    return selectedBlockIds.has(blockId);
  }, [selectedBlockIds]);

  // Handle drag selection
  const handleMouseDown = useCallback((e: MouseEvent) => {
    // Only start selection if clicking on empty editor space
    const target = e.target as HTMLElement;
    if (!containerRef.current) return;
    
    // Don't start selection if clicking on a block or control
    if (target.closest('.block-wrapper') || target.closest('button') || target.closest('input') || target.closest('textarea')) {
      return;
    }

    const rect = containerRef.current.getBoundingClientRect();
    const startX = e.clientX - rect.left;
    const startY = e.clientY - rect.top;

    setIsSelecting(true);
    setSelectionRect({ startX, startY, endX: startX, endY: startY });
    clearSelection();
  }, [containerRef, clearSelection]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isSelecting || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const endX = e.clientX - rect.left;
    const endY = e.clientY - rect.top;

    setSelectionRect(prev => prev ? { ...prev, endX, endY } : null);

    // Find blocks that intersect with selection rectangle
    const blocks = containerRef.current.querySelectorAll('.block-wrapper');
    const newSelectedIds = new Set<string>();

    const selLeft = Math.min(selectionRect?.startX || 0, endX);
    const selRight = Math.max(selectionRect?.startX || 0, endX);
    const selTop = Math.min(selectionRect?.startY || 0, endY);
    const selBottom = Math.max(selectionRect?.startY || 0, endY);

    blocks.forEach((block) => {
      const blockRect = block.getBoundingClientRect();
      const blockLeft = blockRect.left - rect.left;
      const blockRight = blockRect.right - rect.left;
      const blockTop = blockRect.top - rect.top;
      const blockBottom = blockRect.bottom - rect.top;

      // Check intersection
      if (!(blockRight < selLeft || blockLeft > selRight || blockBottom < selTop || blockTop > selBottom)) {
        const blockId = block.getAttribute('data-block-id');
        if (blockId) newSelectedIds.add(blockId);
      }
    });

    setSelectedBlockIds(newSelectedIds);
  }, [isSelecting, containerRef, selectionRect]);

  const handleMouseUp = useCallback(() => {
    setIsSelecting(false);
    setSelectionRect(null);
  }, []);

  // Handle keyboard shortcuts for selected blocks
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (selectedBlockIds.size === 0) return;
    
    if (e.key === 'Delete' || e.key === 'Backspace') {
      // Don't handle if we're in an input/textarea
      if ((e.target as HTMLElement).tagName === 'INPUT' || (e.target as HTMLElement).tagName === 'TEXTAREA') {
        return;
      }
      e.preventDefault();
      // The parent component should handle actual deletion
      const event = new CustomEvent('deleteSelectedBlocks', { detail: { blockIds: Array.from(selectedBlockIds) } });
      document.dispatchEvent(event);
    }

    if (e.key === 'Escape') {
      clearSelection();
    }
  }, [selectedBlockIds, clearSelection]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      container.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [containerRef, handleMouseDown, handleMouseMove, handleMouseUp, handleKeyDown]);

  // Get selection rectangle style
  const getSelectionRectStyle = () => {
    if (!selectionRect || !isSelecting) return null;
    
    const left = Math.min(selectionRect.startX, selectionRect.endX);
    const top = Math.min(selectionRect.startY, selectionRect.endY);
    const width = Math.abs(selectionRect.endX - selectionRect.startX);
    const height = Math.abs(selectionRect.endY - selectionRect.startY);

    return {
      left: `${left}px`,
      top: `${top}px`,
      width: `${width}px`,
      height: `${height}px`,
    };
  };

  return {
    selectedBlockIds,
    selectBlock,
    clearSelection,
    isBlockSelected,
    isSelecting,
    selectionRectStyle: getSelectionRectStyle(),
  };
}
