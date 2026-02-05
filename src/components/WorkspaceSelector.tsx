import { useState } from 'react';
import { ChevronDown, Building2, GraduationCap, Home, Check, Plus } from 'lucide-react';
import { Workspace, WorkspaceType, createWorkspace } from '@/types/workspace';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface WorkspaceSelectorProps {
  workspaces: Workspace[];
  currentWorkspace: Workspace;
  onSelectWorkspace: (workspace: Workspace) => void;
  onAddWorkspace: (workspace: Workspace) => void;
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

const getTypeLabel = (type: WorkspaceType) => {
  switch (type) {
    case 'personal': return 'Personal';
    case 'school': return 'School';
    case 'office': return 'Office';
  }
};

export function WorkspaceSelector({
  workspaces,
  currentWorkspace,
  onSelectWorkspace,
  onAddWorkspace,
}: WorkspaceSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState('');
  const [newWorkspaceType, setNewWorkspaceType] = useState<WorkspaceType>('personal');

  const handleAddWorkspace = () => {
    if (!newWorkspaceName.trim()) return;
    const newWorkspace = createWorkspace(newWorkspaceName.trim(), newWorkspaceType);
    onAddWorkspace(newWorkspace);
    setNewWorkspaceName('');
    setNewWorkspaceType('personal');
    setShowAddDialog(false);
  };

  const otherWorkspaces = workspaces.filter(w => w.id !== currentWorkspace.id);

  return (
    <>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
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
          className="w-72 p-2 bg-popover border border-border shadow-lg" 
          align="start"
          sideOffset={4}
        >
          {/* Current Workspace - Larger Display */}
          <div className="p-3 mb-2 rounded-lg bg-accent/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                {getWorkspaceIcon(currentWorkspace)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground truncate">
                  {currentWorkspace.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {getTypeLabel(currentWorkspace.type)} workspace
                </p>
                {currentWorkspace.description && (
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">
                    {currentWorkspace.description}
                  </p>
                )}
              </div>
              <Check className="w-4 h-4 text-primary flex-shrink-0" />
            </div>
          </div>

          {/* Divider */}
          {otherWorkspaces.length > 0 && (
            <div className="border-t border-border my-2" />
          )}

          {/* Other Workspaces */}
          {otherWorkspaces.length > 0 && (
            <div className="space-y-0.5">
              <div className="text-xs font-medium text-muted-foreground px-2 py-1">
                Switch workspace
              </div>
              {otherWorkspaces.map((workspace) => (
                <button
                  key={workspace.id}
                  onClick={() => {
                    onSelectWorkspace(workspace);
                    setIsOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2 py-2 rounded-md hover:bg-accent transition-colors"
                >
                  <div className="w-6 h-6 rounded flex items-center justify-center flex-shrink-0">
                    {getWorkspaceIcon(workspace)}
                  </div>
                  <span className="flex-1 text-sm text-left truncate">
                    {workspace.name}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Add Workspace */}
          <div className="border-t border-border mt-2 pt-2">
            <button
              onClick={() => {
                setShowAddDialog(true);
                setIsOpen(false);
              }}
              className="w-full flex items-center gap-2 px-2 py-2 rounded-md hover:bg-accent transition-colors text-muted-foreground"
            >
              <Plus className="w-4 h-4" />
              <span className="text-sm">Add workspace</span>
            </button>
          </div>
        </PopoverContent>
      </Popover>

      {/* Add Workspace Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Workspace</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Workspace Name</label>
              <Input
                value={newWorkspaceName}
                onChange={(e) => setNewWorkspaceName(e.target.value)}
                placeholder="My Workspace"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Type</label>
              <div className="flex gap-2">
                {(['personal', 'school', 'office'] as WorkspaceType[]).map((type) => (
                  <button
                    key={type}
                    onClick={() => setNewWorkspaceType(type)}
                    className={cn(
                      "flex-1 py-2 px-3 rounded-md border text-sm font-medium transition-colors",
                      newWorkspaceType === type
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border hover:bg-accent"
                    )}
                  >
                    {getTypeLabel(type)}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddWorkspace} disabled={!newWorkspaceName.trim()}>
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
