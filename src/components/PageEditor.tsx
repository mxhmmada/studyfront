import { useState, useRef } from 'react';
import { Image, X, Upload } from 'lucide-react';
import { Page } from '@/types/models';
import { EmojiPicker } from './EmojiPicker';
import { BlockEditor } from './BlockEditor';

interface PageEditorProps {
  page: Page;
  onUpdatePage: (page: Page) => void;
}

export function PageEditor({ page, onUpdatePage }: PageEditorProps) {
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showBannerOptions, setShowBannerOptions] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onUpdatePage({ ...page, title: e.target.value });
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

  const removeBanner = () => {
    onUpdatePage({ ...page, banner: null });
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
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/20 to-transparent" />
          <button
            onClick={removeBanner}
            className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 w-8 h-8 flex items-center justify-center rounded-lg bg-background/90 hover:bg-destructive/10 transition-all"
          >
            <X className="w-4 h-4 text-foreground hover:text-destructive" />
          </button>
        </div>
      ) : null}

      {/* Content */}
      <div className="max-w-3xl mx-auto px-12 py-8">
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
                <EmojiPicker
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

        {/* Title */}
        <input
          type="text"
          value={page.title}
          onChange={handleTitleChange}
          placeholder="Untitled"
          className="page-title mb-6"
        />

        {/* Block Editor */}
        <BlockEditor
          page={page}
          onUpdatePage={onUpdatePage}
        />
      </div>
    </div>
  );
}
