import { ChevronDown, Building2, GraduationCap, Home, Check } from 'lucide-react';
import { Workspace, WorkspaceType } from '@/types/workspace';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';

interface WorkspaceSelectorProps {
  workspaces: Workspace[];
  currentWorkspace: Workspace;
  onSelectWorkspace: (workspace: Workspace) => void;
}

const getWorkspaceIcon = (workspace: Workspace) => {
  if (workspace.type === 'personal' && workspace.icon) {
    return <span className="text-lg">{workspace.icon}</span>;
  }
  if (workspace.institutionIcon) {
    return <span className="text-lg">{workspace.institutionIcon}</span>;
  }
  
  switch (workspace.type) {
    case 'school':
      return <GraduationCap className="w-5 h-5 text-primary" />;
    case 'office':
      return <Building2 className="w-5 h-5 text-primary" />;
    default:
      return <Home className="w-5 h-5 text-primary" />;
  }
};

export function WorkspaceSelector({
  workspaces,
  currentWorkspace,
  onSelectWorkspace,
}: WorkspaceSelectorProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button className="w-full flex items-center gap-2 px-3 py-2.5 hover:bg-notion-hover rounded-md transition-colors">
          <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
            {getWorkspaceIcon(currentWorkspace)}
          </div>
          <div className="flex-1 min-w-0 text-left">
            <p className="text-sm font-medium text-foreground truncate">
              {currentWorkspace.name}
            </p>
          </div>
          <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0" />
        </button>
      </PopoverTrigger>
      <PopoverContent 
        className="w-56 p-1 bg-popover border border-border shadow-lg" 
        align="start"
        sideOffset={4}
      >
        <div className="text-xs font-medium text-muted-foreground px-2 py-1.5">
          Workspaces
        </div>
        {workspaces.map((workspace) => (
          <button
            key={workspace.id}
            onClick={() => onSelectWorkspace(workspace)}
            className={cn(
              "w-full flex items-center gap-2 px-2 py-2 rounded-md hover:bg-accent transition-colors",
              currentWorkspace.id === workspace.id && "bg-accent"
            )}
          >
            <div className="w-6 h-6 rounded flex items-center justify-center flex-shrink-0">
              {getWorkspaceIcon(workspace)}
            </div>
            <span className="flex-1 text-sm text-left truncate">
              {workspace.name}
            </span>
            {currentWorkspace.id === workspace.id && (
              <Check className="w-4 h-4 text-primary" />
            )}
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
}
