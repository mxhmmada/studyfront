import { useState, useRef, useEffect, KeyboardEvent } from 'react';
import { Image, Trash2, RefreshCw, Upload, MoreHorizontal } from 'lucide-react';
import { Page } from '@/types/models';
import { FullEmojiPicker } from './FullEmojiPicker';
import { BlockEditor, BlockEditorRef } from './BlockEditor';
import { PageStylePanel, PageStyle } from './PageStylePanel';
import { cn } from '@/lib/utils';

interface PageEditorProps {
  page: Page;
  pages: Page[];
  onUpdatePage: (page: Page) => void;
}

export function PageEditor({ page, pages, onUpdatePage }: PageEditorProps) {
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showBannerOptions, setShowBannerOptions] = useState(false);
  const [showStylePanel, setShowStylePanel] = useState(false);
  const [pageStyle, setPageStyle] = useState<PageStyle>({ typography: 'default', width: 'medium' });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const blockEditorRef = useRef<BlockEditorRef>(null);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onUpdatePage({ ...page, title: e.target.value });
  };

  const handleTitleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      // Focus the first block in the editor
      blockEditorRef.current?.focusFirstBlock();
    }
  };

  const handleEmojiSelect = (emoji: string) => {
    onUpdatePage({ ...page, icon: emoji });
  };

  const handleBannerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        onUpdatePage({ ...page, banner: event.target?.result as string });
      };
      reader.readAsDataURL(file);
    }
    setShowBannerOptions(false);
  };

  const handleBannerReplace = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        onUpdatePage({ ...page, banner: event.target?.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const removeBanner = () => {
    onUpdatePage({ ...page, banner: null });
  };

  const handleStyleUpdate = (style: Partial<PageStyle>) => {
    setPageStyle(prev => ({ ...prev, ...style }));
  };

  const handleMovePage = (targetPageId: string | null) => {
    onUpdatePage({ ...page, parentId: targetPageId });
  };

  const getTypographyClass = () => {
    switch (pageStyle.typography) {
      case 'serif': return 'font-serif';
      case 'mono': return 'font-mono';
      default: return '';
    }
  };

  const getWidthClass = () => {
    switch (pageStyle.width) {
      case 'small': return 'max-w-xl';
      case 'full': return 'max-w-5xl';
      default: return 'max-w-3xl';
    }
  };

  return (
    <div className={cn("flex-1 h-screen overflow-y-auto custom-scrollbar bg-background", getTypographyClass())}>
      {/* Banner */}
      {page.banner ? (
        <div className="relative group">
          <img 
            src={page.banner} 
            alt="Page banner" 
            className="w-full h-48 object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/20 to-transparent" />
          
          {/* Hover controls - top right */}
          <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => replaceInputRef.current?.click()}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-background/90 hover:bg-background rounded-md shadow-sm transition-colors"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Replace</span>
            </button>
            <button
              onClick={removeBanner}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-background/90 hover:bg-destructive/10 hover:text-destructive rounded-md shadow-sm transition-colors"
            >
              <Trash2 className="w-3 h-3" />
              <span>Delete</span>
            </button>
          </div>
          
          <input
            ref={replaceInputRef}
            type="file"
            accept="image/*"
            onChange={handleBannerReplace}
            className="hidden"
          />
        </div>
      ) : null}

      {/* Content */}
      <div className={cn("mx-auto px-12 py-8", getWidthClass())}>
        {/* Page style button - top right */}
        <div className="flex justify-end mb-4">
          <button
            onClick={() => setShowStylePanel(true)}
            className="flex items-center gap-1.5 px-2 py-1 text-sm text-muted-foreground hover:bg-notion-hover rounded-md transition-colors"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>

        {/* Icon and actions row */}
        <div className="relative mb-4 flex items-center gap-3">
          {/* Emoji icon */}
          <button
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            className="emoji-button relative"
          >
            {page.icon}
          </button>
          
          {showEmojiPicker && (
            <>
              <div 
                className="fixed inset-0 z-40" 
                onClick={() => setShowEmojiPicker(false)} 
              />
              <div className="relative z-50">
                <FullEmojiPicker
                  currentEmoji={page.icon}
                  onSelect={handleEmojiSelect}
                  onClose={() => setShowEmojiPicker(false)}
                />
              </div>
            </>
          )}

          {/* Add banner button (only show if no banner) */}
          {!page.banner && (
            <div className="relative">
              <button
                onClick={() => setShowBannerOptions(!showBannerOptions)}
                className="flex items-center gap-1.5 px-2 py-1 text-sm text-muted-foreground hover:bg-notion-hover rounded-md transition-colors"
              >
                <Image className="w-4 h-4" />
                <span>Add cover</span>
              </button>
              
              {showBannerOptions && (
                <>
                  <div 
                    className="fixed inset-0 z-40" 
                    onClick={() => setShowBannerOptions(false)} 
                  />
                  <div className="absolute left-0 top-full mt-1 bg-popover border border-border rounded-lg shadow-lg py-1 z-50 min-w-[160px] animate-fade-in">
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-notion-hover transition-colors"
                    >
                      <Upload className="w-4 h-4 text-notion-icon" />
                      <span>Upload image</span>
                    </button>
                  </div>
                </>
              )}
              
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleBannerUpload}
                className="hidden"
              />
            </div>
          )}
        </div>

        {/* Title - single line, no scroll */}
        <input
          ref={titleInputRef}
          type="text"
          value={page.title}
          onChange={handleTitleChange}
          onKeyDown={handleTitleKeyDown}
          placeholder="Untitled"
          className="page-title mb-6 overflow-hidden text-ellipsis whitespace-nowrap"
        />

        {/* Block Editor */}
        <BlockEditor
          ref={blockEditorRef}
          page={page}
          onUpdatePage={onUpdatePage}
        />
      </div>

      {/* Page Style Panel */}
      <PageStylePanel
        isOpen={showStylePanel}
        onClose={() => setShowStylePanel(false)}
        page={page}
        pageStyle={pageStyle}
        onUpdateStyle={handleStyleUpdate}
        pages={pages}
        onMovePage={handleMovePage}
      />
    </div>
  );
}
