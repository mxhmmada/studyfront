import { useState, useCallback, useEffect, useRef, createRef } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { Plus } from 'lucide-react';
import { Page, Block } from '@/types/models';
import { createNewBlock } from '@/utils/pageHelpers';
import { BlockEditorItem, BlockEditorItemRef, BlockTypeMenu } from './BlockEditorItem';

interface BlockEditorProps {
  page: Page;
  onUpdatePage: (page: Page) => void;
}

export function BlockEditor({ page, onUpdatePage }: BlockEditorProps) {
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [focusIndex, setFocusIndex] = useState<number | null>(null);
  const [focusAtEnd, setFocusAtEnd] = useState(false);
  const blockRefs = useRef<Map<string, React.RefObject<BlockEditorItemRef>>>(new Map());

  // Create or get ref for a block
  const getBlockRef = (blockId: string) => {
    if (!blockRefs.current.has(blockId)) {
      blockRefs.current.set(blockId, createRef<BlockEditorItemRef>());
    }
    return blockRefs.current.get(blockId)!;
  };

  // Focus on newly created block
  useEffect(() => {
    if (focusIndex !== null && page.blocks[focusIndex]) {
      const block = page.blocks[focusIndex];
      const ref = blockRefs.current.get(block.id);
      if (ref?.current) {
        ref.current.focus(focusAtEnd);
      }
      setFocusIndex(null);
      setFocusAtEnd(false);
    }
  }, [focusIndex, page.blocks, focusAtEnd]);

  // Handle paste for images
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const file = items[i].getAsFile();
          if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
              const imageUrl = event.target?.result as string;
              addBlock('image', imageUrl);
            };
            reader.readAsDataURL(file);
          }
          break;
        }
      }
    };

    document.addEventListener('paste', handlePaste);
    return () => document.removeEventListener('paste', handlePaste);
  }, [page]);

  const updateBlock = useCallback((updatedBlock: Block) => {
    const newBlocks = page.blocks.map(b => 
      b.id === updatedBlock.id ? updatedBlock : b
    );
    onUpdatePage({ ...page, blocks: newBlocks });
  }, [page, onUpdatePage]);

  const deleteBlock = useCallback((blockId: string) => {
    if (page.blocks.length <= 1) {
      // Don't delete the last block, just clear it
      const newBlocks = [createNewBlock('text')];
      onUpdatePage({ ...page, blocks: newBlocks });
      return;
    }
    const newBlocks = page.blocks.filter(b => b.id !== blockId);
    onUpdatePage({ ...page, blocks: newBlocks });
  }, [page, onUpdatePage]);

  const addBlock = useCallback((type: Block['type'] = 'text', content = '') => {
    const newBlock = createNewBlock(type, content);
    onUpdatePage({ ...page, blocks: [...page.blocks, newBlock] });
    setFocusIndex(page.blocks.length);
  }, [page, onUpdatePage]);

  const addBlockAfter = useCallback((index: number, type: Block['type'] = 'text') => {
    const newBlock = createNewBlock(type);
    const newBlocks = [...page.blocks];
    newBlocks.splice(index + 1, 0, newBlock);
    onUpdatePage({ ...page, blocks: newBlocks });
    // Focus the new block
    setFocusIndex(index + 1);
  }, [page, onUpdatePage]);

  const mergeWithPrevious = useCallback((index: number) => {
    if (index === 0) return;
    
    const currentBlock = page.blocks[index];
    const prevBlock = page.blocks[index - 1];
    
    if (prevBlock.type === 'text' && currentBlock.type === 'text') {
      const mergedContent = prevBlock.content + currentBlock.content;
      const newBlocks = page.blocks
        .map((b, i) => i === index - 1 ? { ...b, content: mergedContent } : b)
        .filter((_, i) => i !== index);
      onUpdatePage({ ...page, blocks: newBlocks });
      // Focus the previous block at the end
      setFocusIndex(index - 1);
      setFocusAtEnd(true);
    } else {
      deleteBlock(currentBlock.id);
      // Focus the previous block
      setFocusIndex(index - 1);
      setFocusAtEnd(true);
    }
  }, [page, onUpdatePage, deleteBlock]);

  const onDragEnd = useCallback((result: DropResult) => {
    if (!result.destination) return;
    
    const items = Array.from(page.blocks);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    
    onUpdatePage({ ...page, blocks: items });
  }, [page, onUpdatePage]);

  return (
    <div className="mt-4">
      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId="blocks">
          {(provided) => (
            <div 
              {...provided.droppableProps} 
              ref={provided.innerRef}
              className="space-y-1"
            >
              {page.blocks.map((block, index) => (
                <Draggable key={block.id} draggableId={block.id} index={index}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                    >
                      <BlockEditorItem
                        ref={getBlockRef(block.id)}
                        block={block}
                        index={index}
                        onUpdate={updateBlock}
                        onDelete={() => deleteBlock(block.id)}
                        onAddAfter={(type) => addBlockAfter(index, type)}
                        onMergeWithPrevious={index > 0 ? () => mergeWithPrevious(index) : undefined}
                        dragHandleProps={provided.dragHandleProps}
                        isDragging={snapshot.isDragging}
                      />
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>

      {/* Add block button */}
      <div className="relative mt-2">
        <button
          onClick={() => setShowAddMenu(!showAddMenu)}
          className="flex items-center gap-2 px-2 py-1.5 text-sm text-muted-foreground hover:bg-notion-hover rounded-md transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add a block</span>
        </button>
        
        {showAddMenu && (
          <BlockTypeMenu
            onSelect={(type) => addBlock(type)}
            onClose={() => setShowAddMenu(false)}
          />
        )}
      </div>
    </div>
  );
}
