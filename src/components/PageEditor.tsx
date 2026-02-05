import { useState, useRef, useEffect, KeyboardEvent } from 'react';
import { Image, Upload, MoreHorizontal, Smile } from 'lucide-react';
import { Page } from '@/types/models';
import { FullEmojiPicker } from './FullEmojiPicker';
import { BlockEditor, BlockEditorRef } from './BlockEditor';
import { PageStylePanel, PageStyle } from './PageStylePanel';
import { CoverControls } from './CoverControls';
import { cn } from '@/lib/utils';

interface PageEditorProps {
  page: Page;
  pages: Page[];
  onUpdatePage: (page: Page) => void;
  onAddPage: (parentId?: string) => Page;
  onNavigateToPage: (pageId: string) => void;
}

// Default emoji for new pages (empty means no icon)
const DEFAULT_PAGE_ICON = '';

export function PageEditor({ page, pages, onUpdatePage, onAddPage, onNavigateToPage }: PageEditorProps) {
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showBannerOptions, setShowBannerOptions] = useState(false);
  const [showStylePanel, setShowStylePanel] = useState(false);
  const [pageStyle, setPageStyle] = useState<PageStyle>({ typography: 'default', width: 'medium' });
  // Initialize cover offset from page data
  const [coverOffsetY, setCoverOffsetY] = useState(page.bannerOffsetY || 0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const blockEditorRef = useRef<BlockEditorRef>(null);

  // Sync cover offset when page changes
  useEffect(() => {
    setCoverOffsetY(page.bannerOffsetY || 0);
  }, [page.id, page.bannerOffsetY]);

  const hasIcon = page.icon && page.icon !== DEFAULT_PAGE_ICON;
  const hasCover = !!page.banner;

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
        onUpdatePage({ ...page, banner: event.target?.result as string, bannerOffsetY: 0 });
        setCoverOffsetY(0); // Reset offset for new image
      };
      reader.readAsDataURL(file);
    }
    setShowBannerOptions(false);
  };

  const removeBanner = () => {
    onUpdatePage({ ...page, banner: null, bannerOffsetY: 0 });
    setCoverOffsetY(0);
  };

  const handleCoverReposition = (offsetY: number) => {
    setCoverOffsetY(offsetY);
    // Persist the offset to the page model
    onUpdatePage({ ...page, bannerOffsetY: offsetY });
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

  const handleAddIcon = () => {
    setShowEmojiPicker(true);
  };

  const handleRemoveIcon = () => {
    onUpdatePage({ ...page, icon: DEFAULT_PAGE_ICON });
  };

  return (
    <div className="flex-1 h-screen overflow-y-auto custom-scrollbar bg-background">
      {/* Banner */}
      {page.banner ? (
        <div className="relative group">
          <img 
            src={page.banner} 
            alt="Page banner" 
            className="w-full h-48 object-cover"
            style={{ objectPosition: `center ${50 + coverOffsetY}%` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/20 to-transparent pointer-events-none" />
          
          <CoverControls
            hasCover={true}
            onReplace={() => fileInputRef.current?.click()}
            onDelete={removeBanner}
            onReposition={handleCoverReposition}
            currentOffsetY={coverOffsetY}
          />
          
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleBannerUpload}
            className="hidden"
          />
        </div>
      ) : null}

      {/* Content */}
      <div className={cn("page-content-container mx-auto px-12 py-8", getWidthClass(), getTypographyClass())}>
        {/* Page style button - top right */}
        <div className="flex justify-end mb-4">
          <button
            onClick={() => setShowStylePanel(true)}
            className="flex items-center gap-1.5 px-2 py-1 text-sm text-muted-foreground hover:bg-notion-hover rounded-md transition-colors"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>

        {/* Add icon / Add cover controls - shown when missing */}
        {(!hasIcon || !hasCover) && (
          <div className="flex items-center gap-2 mb-4 opacity-0 hover:opacity-100 focus-within:opacity-100 transition-opacity">
            {!hasIcon && (
              <div className="relative">
                <button
                  onClick={handleAddIcon}
                  className="flex items-center gap-1.5 px-2 py-1 text-sm text-muted-foreground hover:bg-notion-hover rounded-md transition-colors"
                >
                  <Smile className="w-4 h-4" />
                  <span>Add icon</span>
                </button>
                
                {showEmojiPicker && !hasIcon && (
                  <>
                    <div 
                      className="fixed inset-0 z-40" 
                      onClick={() => setShowEmojiPicker(false)} 
                    />
                    <div className="absolute left-0 top-full z-50">
                      <FullEmojiPicker
                        currentEmoji={page.icon}
                        onSelect={handleEmojiSelect}
                        onClose={() => setShowEmojiPicker(false)}
                      />
                    </div>
                  </>
                )}
              </div>
            )}
            {!hasCover && (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 px-2 py-1 text-sm text-muted-foreground hover:bg-notion-hover rounded-md transition-colors"
              >
                <Image className="w-4 h-4" />
                <span>Add cover</span>
              </button>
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

        {/* Icon row - only show if icon exists */}
        {hasIcon && (
          <div className="relative mb-4">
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
                <div className="absolute left-0 top-full z-50">
                  <FullEmojiPicker
                    currentEmoji={page.icon}
                    onSelect={handleEmojiSelect}
                    onClose={() => setShowEmojiPicker(false)}
                  />
                </div>
              </>
            )}
          </div>
        )}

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
          pages={pages}
          onUpdatePage={onUpdatePage}
          onAddPage={onAddPage}
          onNavigateToPage={onNavigateToPage}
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
