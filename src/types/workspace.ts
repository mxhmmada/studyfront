export type WorkspaceType = 'personal' | 'school' | 'office';

export interface Workspace {
  id: string;
  name: string;
  type: WorkspaceType;
  icon?: string; // Custom icon for personal workspaces
  institutionIcon?: string; // Locked icon for school/office
  description?: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  workspaces: Workspace[];
}

export const createWorkspace = (name: string, type: WorkspaceType, icon?: string): Workspace => ({
  id: `${type}-${Date.now()}`,
  name,
  type,
  icon: type === 'personal' ? icon || '🏠' : undefined,
  institutionIcon: type !== 'personal' ? (type === 'school' ? '🎓' : '🏢') : undefined,
});

export const defaultWorkspaces: Workspace[] = [
  {
    id: 'personal-1',
    name: 'Personal',
    type: 'personal',
    icon: '🏠',
    description: 'Your personal workspace',
  },
  {
    id: 'school-1',
    name: 'Capital School',
    type: 'school',
    institutionIcon: '🎓',
    description: 'School workspace',
  },
];

export const defaultAccount: UserAccount = {
  id: 'user-1',
  name: 'User',
  email: 'user@example.com',
  workspaces: defaultWorkspaces,
};
