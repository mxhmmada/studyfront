export type WorkspaceType = 'personal' | 'school' | 'office';

export interface Workspace {
  id: string;
  name: string;
  type: WorkspaceType;
  icon?: string; // Custom icon for personal workspaces
  institutionIcon?: string; // Locked icon for school/office
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  workspaces: Workspace[];
}

export const defaultWorkspaces: Workspace[] = [
  {
    id: 'personal-1',
    name: 'Personal',
    type: 'personal',
    icon: '🏠',
  },
  {
    id: 'school-1',
    name: 'Capital School',
    type: 'school',
    institutionIcon: '🎓',
  },
];

export const defaultAccount: UserAccount = {
  id: 'user-1',
  name: 'User',
  email: 'user@example.com',
  workspaces: defaultWorkspaces,
};
