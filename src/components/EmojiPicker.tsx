import { useState } from 'react';

const EMOJI_CATEGORIES = [
  {
    name: 'Documents',
    emojis: ['📝', '📄', '📋', '📌', '📎', '🗒️', '📓', '📔', '📕', '📗', '📘', '📙']
  },
  {
    name: 'Objects',
    emojis: ['💡', '⭐', '🎯', '🔖', '💼', '🏠', '🚀', '💻', '🎨', '🔧', '🎵', '📷']
  },
  {
    name: 'Nature',
    emojis: ['🌟', '🌙', '☀️', '🌈', '🌸', '🌺', '🌻', '🍀', '🌲', '🌊', '🔥', '❄️']
  },
  {
    name: 'Faces',
    emojis: ['😀', '😊', '🤔', '😎', '🥳', '😴', '🤓', '😇', '🙃', '😏', '🤗', '😌']
  },
  {
    name: 'Symbols',
    emojis: ['❤️', '💜', '💙', '💚', '💛', '🧡', '🤍', '🖤', '✨', '💫', '⚡', '🎁']
  }
];

interface EmojiPickerProps {
  currentEmoji: string;
  onSelect: (emoji: string) => void;
  onClose: () => void;
}

export function EmojiPicker({ currentEmoji, onSelect, onClose }: EmojiPickerProps) {
  const [selectedCategory, setSelectedCategory] = useState(0);

  return (
    <div className="absolute left-0 top-full mt-2 bg-popover border border-border rounded-xl shadow-xl p-3 z-50 w-72 animate-fade-in">
      {/* Current emoji display */}
      <div className="flex items-center justify-between mb-3 pb-3 border-b border-notion-divider">
        <span className="text-sm text-muted-foreground">Current icon</span>
        <span className="text-2xl">{currentEmoji}</span>
      </div>

      {/* Category tabs */}
      <div className="flex gap-1 mb-3 overflow-x-auto pb-1">
        {EMOJI_CATEGORIES.map((cat, idx) => (
          <button
            key={cat.name}
            onClick={() => setSelectedCategory(idx)}
            className={`px-2 py-1 text-xs rounded-md whitespace-nowrap transition-colors ${
              selectedCategory === idx 
                ? 'bg-primary text-primary-foreground' 
                : 'text-muted-foreground hover:bg-notion-hover'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Emoji grid */}
      <div className="grid grid-cols-6 gap-1">
        {EMOJI_CATEGORIES[selectedCategory].emojis.map((emoji) => (
          <button
            key={emoji}
            onClick={() => {
              onSelect(emoji);
              onClose();
            }}
            className={`w-10 h-10 flex items-center justify-center text-xl rounded-lg hover:bg-notion-hover transition-colors ${
              emoji === currentEmoji ? 'bg-notion-selected' : ''
            }`}
          >
            {emoji}
          </button>
        ))}
      </div>

      {/* Random button */}
      <button
        onClick={() => {
          const allEmojis = EMOJI_CATEGORIES.flatMap(c => c.emojis);
          const randomEmoji = allEmojis[Math.floor(Math.random() * allEmojis.length)];
          onSelect(randomEmoji);
          onClose();
        }}
        className="w-full mt-3 py-2 text-sm text-muted-foreground hover:bg-notion-hover rounded-lg transition-colors"
      >
        🎲 Random
      </button>
    </div>
  );
}
