import { UserPlus, Check, LogOut } from 'lucide-react';
import { UserAccount } from '@/types/workspace';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';

interface ProfilePopoverProps {
  accounts: UserAccount[];
  currentAccount: UserAccount;
  onSelectAccount: (account: UserAccount) => void;
  onAddAccount: () => void;
}

export function ProfilePopover({
  accounts,
  currentAccount,
  onSelectAccount,
  onAddAccount,
}: ProfilePopoverProps) {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button className="w-full flex items-center gap-2 px-3 py-2.5 hover:bg-notion-hover rounded-md transition-colors">
          {currentAccount.avatar ? (
            <img
              src={currentAccount.avatar}
              alt={currentAccount.name}
              className="w-8 h-8 rounded-full object-cover flex-shrink-0"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-medium text-primary">
                {getInitials(currentAccount.name)}
              </span>
            </div>
          )}
          <div className="flex-1 min-w-0 text-left">
            <p className="text-sm font-medium text-foreground truncate">
              {currentAccount.name}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {currentAccount.email}
            </p>
          </div>
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="w-64 p-2 bg-popover border border-border shadow-lg"
        align="start"
        side="top"
        sideOffset={4}
      >
        {/* Current Account (Large) */}
        <div className="flex items-center gap-3 p-2 mb-2">
          {currentAccount.avatar ? (
            <img
              src={currentAccount.avatar}
              alt={currentAccount.name}
              className="w-12 h-12 rounded-full object-cover"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-lg font-medium text-primary">
                {getInitials(currentAccount.name)}
              </span>
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">
              {currentAccount.name}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {currentAccount.email}
            </p>
          </div>
        </div>

        <div className="border-t border-border my-1" />

        {/* Other Accounts */}
        {accounts.length > 1 && (
          <>
            <div className="text-xs font-medium text-muted-foreground px-2 py-1.5">
              Switch account
            </div>
            {accounts
              .filter((acc) => acc.id !== currentAccount.id)
              .map((account) => (
                <button
                  key={account.id}
                  onClick={() => onSelectAccount(account)}
                  className="w-full flex items-center gap-2 px-2 py-2 rounded-md hover:bg-accent transition-colors"
                >
                  {account.avatar ? (
                    <img
                      src={account.avatar}
                      alt={account.name}
                      className="w-6 h-6 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-xs font-medium text-primary">
                        {getInitials(account.name)}
                      </span>
                    </div>
                  )}
                  <span className="flex-1 text-sm text-left truncate">
                    {account.name}
                  </span>
                </button>
              ))}
            <div className="border-t border-border my-1" />
          </>
        )}

        {/* Add Account */}
        <button
          onClick={onAddAccount}
          className="w-full flex items-center gap-2 px-2 py-2 rounded-md hover:bg-accent transition-colors"
        >
          <UserPlus className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm">Add account</span>
        </button>
      </PopoverContent>
    </Popover>
  );
}
