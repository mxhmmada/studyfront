import { LogOut } from 'lucide-react';
import { Profile } from '@/hooks/useAuth';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

interface ProfilePopoverProps {
  profile: Profile | null;
  onSignOut: () => void;
}

export function ProfilePopover({ profile, onSignOut }: ProfilePopoverProps) {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const displayName = profile?.name || 'User';
  const displayEmail = profile?.email || '';

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button className="w-full flex items-center gap-2 px-3 py-2.5 hover:bg-[hsl(var(--notion-hover))] rounded-md transition-colors">
          {profile?.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={displayName}
              className="w-8 h-8 rounded-full object-cover flex-shrink-0"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-medium text-primary">
                {getInitials(displayName)}
              </span>
            </div>
          )}
          <div className="flex-1 min-w-0 text-left">
            <p className="text-sm font-medium text-foreground truncate">
              {displayName}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {displayEmail}
            </p>
          </div>
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="w-64 p-2 bg-popover border border-border shadow-lg z-50"
        align="start"
        side="top"
        sideOffset={4}
      >
        {/* Current Account */}
        <div className="flex items-center gap-3 p-2 mb-2">
          {profile?.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={displayName}
              className="w-12 h-12 rounded-full object-cover"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-lg font-medium text-primary">
                {getInitials(displayName)}
              </span>
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">
              {displayName}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {displayEmail}
            </p>
          </div>
        </div>

        <div className="border-t border-border my-1" />

        {/* Sign Out */}
        <button
          onClick={onSignOut}
          className="w-full flex items-center gap-2 px-2 py-2 rounded-md hover:bg-accent transition-colors text-muted-foreground hover:text-destructive"
        >
          <LogOut className="w-4 h-4" />
          <span className="text-sm">Sign out</span>
        </button>
      </PopoverContent>
    </Popover>
  );
}
