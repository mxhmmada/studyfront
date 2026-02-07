import { useState, useCallback, useEffect, RefObject } from 'react';
import { Block } from '@/types/models';

export interface SelectionRect {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

export function useBlockSelection(containerRef: RefObject<HTMLDivElement>, blocks?: Block[]) {
  const [selectedBlockIds, setSelectedBlockIds] = useState<Set<string>>(new Set());
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectionRect, setSelectionRect] = useState<SelectionRect | null>(null);
  const [lastSelectedBlockId, setLastSelectedBlockId] = useState<string | null>(null);

  const selectBlock = useCallback((blockId: string, addToSelection = false) => {
    if (addToSelection && blocks) {
      // Check if Shift is held for range selection
      if (lastSelectedBlockId) {
        const lastIndex = blocks.findIndex(b => b.id === lastSelectedBlockId);
        const currentIndex = blocks.findIndex(b => b.id === blockId);
        if (lastIndex !== -1 && currentIndex !== -1) {
          const start = Math.min(lastIndex, currentIndex);
          const end = Math.max(lastIndex, currentIndex);
          const rangeIds = blocks.slice(start, end + 1).map(b => b.id);
          setSelectedBlockIds(new Set(rangeIds));
          return;
        }
      }
      // Ctrl/Cmd toggle
      setSelectedBlockIds(prev => {
        const newSet = new Set(prev);
        if (newSet.has(blockId)) {
          newSet.delete(blockId);
        } else {
          newSet.add(blockId);
        }
        return newSet;
      });
    } else {
      setSelectedBlockIds(new Set([blockId]));
    }
    setLastSelectedBlockId(blockId);
  }, [blocks, lastSelectedBlockId]);

  const clearSelection = useCallback(() => {
    setSelectedBlockIds(new Set());
    setLastSelectedBlockId(null);
  }, []);

  const isBlockSelected = useCallback((blockId: string) => {
    return selectedBlockIds.has(blockId);
  }, [selectedBlockIds]);

  // Handle drag selection
  const handleMouseDown = useCallback((e: MouseEvent) => {
    const target = e.target as HTMLElement;
    if (!containerRef.current) return;
    
    // Don't start selection if clicking on a block or control
    if (target.closest('.block-wrapper') || target.closest('button') || target.closest('input') || target.closest('textarea')) {
      // If clicking inside content (not on drag handle), clear selection
      if (!target.closest('.block-handle') && !target.closest('[data-block-id]')) {
        clearSelection();
      }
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

  // Keyboard shortcuts for selected blocks
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (selectedBlockIds.size === 0) return;
    
    if (e.key === 'Delete' || e.key === 'Backspace') {
      if ((e.target as HTMLElement).tagName === 'INPUT' || (e.target as HTMLElement).tagName === 'TEXTAREA') {
        return;
      }
      e.preventDefault();
      const event = new CustomEvent('deleteSelectedBlocks', { detail: { blockIds: Array.from(selectedBlockIds) } });
      document.dispatchEvent(event);
    }

    if (e.key === 'Escape') {
      clearSelection();
    }
  }, [selectedBlockIds, clearSelection]);

  // Clear selection when clicking outside
  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!containerRef.current?.contains(target)) {
        clearSelection();
      }
    };
    document.addEventListener('click', handleGlobalClick);
    return () => document.removeEventListener('click', handleGlobalClick);
  }, [containerRef, clearSelection]);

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

  const getSelectionRectStyle = () => {
    if (!selectionRect || !isSelecting) return null;
    const left = Math.min(selectionRect.startX, selectionRect.endX);
    const top = Math.min(selectionRect.startY, selectionRect.endY);
    const width = Math.abs(selectionRect.endX - selectionRect.startX);
    const height = Math.abs(selectionRect.endY - selectionRect.startY);
    return { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` };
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
