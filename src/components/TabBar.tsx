import { Plus, X } from 'lucide-react';
import { Tab } from '@/types/tabs';
import { cn } from '@/lib/utils';
import { DbWorkspace } from '@/hooks/useWorkspaces';

interface TabBarProps {
  tabs: Tab[];
  activeTabId: string;
  workspaces: DbWorkspace[];
  onSwitchTab: (tabId: string) => void;
  onCloseTab: (tabId: string) => void;
  onAddTab: () => void;
}

export function TabBar({ tabs, activeTabId, workspaces, onSwitchTab, onCloseTab, onAddTab }: TabBarProps) {
  if (tabs.length <= 1) return null; // Hide tab bar when only 1 tab

  const getTabLabel = (tab: Tab) => {
    const ws = workspaces.find(w => w.id === tab.workspaceId);
    const wsName = ws?.name || 'New Tab';
    
    if (tab.section === 'ai') return `${wsName} — AI`;
    if (tab.subSection !== 'overview') return `${wsName} — Notes`;
    return wsName;
  };

  return (
    <div className="flex items-center h-9 bg-muted/50 border-b border-border px-1 gap-0.5 overflow-x-auto shrink-0">
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => onSwitchTab(tab.id)}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1 rounded-t-md text-xs transition-colors min-w-0 max-w-[180px] group",
            tab.id === activeTabId
              ? "bg-background text-foreground border border-b-0 border-border"
              : "text-muted-foreground hover:text-foreground hover:bg-background/50"
          )}
        >
          <span className="truncate">{getTabLabel(tab)}</span>
          {tabs.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onCloseTab(tab.id);
              }}
              className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-muted transition-opacity shrink-0"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </button>
      ))}
      <button
        onClick={onAddTab}
        className="p-1 rounded hover:bg-background/50 text-muted-foreground hover:text-foreground transition-colors shrink-0"
        title="New tab"
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
