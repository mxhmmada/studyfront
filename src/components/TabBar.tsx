import { Plus, X, Sparkles, FileText } from 'lucide-react';
import { Tab } from '@/types/tabs';
import { cn } from '@/lib/utils';

interface TabBarProps {
  tabs: Tab[];
  activeTabId: string;
  onSwitchTab: (tabId: string) => void;
  onCloseTab: (tabId: string) => void;
  onAddTab: () => void;
}

export function TabBar({ tabs, activeTabId, onSwitchTab, onCloseTab, onAddTab }: TabBarProps) {
  const getTabIcon = (tab: Tab) => {
    if (tab.type === 'ai') return <Sparkles className="w-4 h-4 text-primary flex-shrink-0" />;
    if (tab.icon && tab.type === 'page') return <span className="text-base flex-shrink-0">{tab.icon}</span>;
    return <FileText className="w-4 h-4 text-muted-foreground flex-shrink-0" />;
  };

  const getTabLabel = (tab: Tab) => {
    if (tab.type === 'ai') return 'StudyFront AI';
    if (tab.type === 'page') return tab.label || 'Untitled';
    return tab.label || 'Notes';
  };

  return (
    <div className="flex items-center h-11 bg-muted/30 border-b border-border px-1 gap-0.5 overflow-x-auto shrink-0">
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => onSwitchTab(tab.id)}
          className={cn(
            "flex items-center gap-2 px-4 h-9 rounded-t-md text-sm transition-colors min-w-0 max-w-[240px] group relative font-medium",
            tab.id === activeTabId
              ? "bg-background text-foreground border-x border-t border-border shadow-sm"
              : "text-muted-foreground hover:text-foreground hover:bg-background/50"
          )}
        >
          {getTabIcon(tab)}
          <span className="truncate">{getTabLabel(tab)}</span>
          {tabs.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onCloseTab(tab.id);
              }}
              className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-muted transition-opacity shrink-0 ml-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </button>
      ))}
      <button
        onClick={onAddTab}
        className="p-2 rounded hover:bg-background/50 text-muted-foreground hover:text-foreground transition-colors shrink-0 ml-0.5"
        title="New tab (Ctrl+T)"
      >
        <Plus className="w-4 h-4" />
      </button>
    </div>
  );
}
