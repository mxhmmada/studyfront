import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

// --- Input validation constants ---
const MAX_WORKSPACE_NAME_LENGTH = 100;
const MAX_DESCRIPTION_LENGTH = 500;
const MAX_ICON_LENGTH = 50;
const VALID_WORKSPACE_TYPES = ['personal', 'school', 'work', 'other'];

function sanitizeWorkspaceName(name: string): string {
  return name.trim().slice(0, MAX_WORKSPACE_NAME_LENGTH);
}

function validateWorkspaceType(type: string): string {
  return VALID_WORKSPACE_TYPES.includes(type) ? type : 'personal';
}

export interface DbWorkspace {
  id: string;
  user_id: string;
  name: string;
  type: string;
  icon: string | null;
  institution_icon: string | null;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export function useWorkspaces(userId: string | undefined) {
  const [workspaces, setWorkspaces] = useState<DbWorkspace[]>([]);
  const [currentWorkspaceId, setCurrentWorkspaceId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const currentWorkspace = workspaces.find(w => w.id === currentWorkspaceId) || workspaces[0] || null;

  // Load workspaces from database
  const fetchWorkspaces = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    
    const { data, error } = await (supabase
      .from('workspaces' as any)
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true }) as any);

    if (error) {
      toast.error('Unable to load workspaces. Please try again.');
      setLoading(false);
      return;
    }

    if (data && (data as any[]).length > 0) {
      setWorkspaces(data as DbWorkspace[]);
      // Restore last selected workspace from localStorage
      const savedId = localStorage.getItem(`sf-workspace-${userId}`);
      if (savedId && data.some(w => w.id === savedId)) {
        setCurrentWorkspaceId(savedId);
      } else {
        setCurrentWorkspaceId(data[0].id);
      }
    } else {
      // Create default workspace for new user
      const { data: created, error: createError } = await (supabase
        .from('workspaces' as any) as any)
        .insert({
          user_id: userId,
          name: 'Personal',
          type: 'personal',
          icon: '🏠',
          description: 'Your personal workspace',
        })
        .select()
        .single();
      
      if (created) {
        setWorkspaces([created as DbWorkspace]);
        setCurrentWorkspaceId((created as DbWorkspace).id);
      }
      if (createError) {
        toast.error('Unable to create workspace. Please try again.');
      }
    }

    setLoading(false);
  }, [userId]);

  useEffect(() => {
    fetchWorkspaces();
  }, [fetchWorkspaces]);

  // Save current workspace selection to localStorage
  useEffect(() => {
    if (userId && currentWorkspaceId) {
      localStorage.setItem(`sf-workspace-${userId}`, currentWorkspaceId);
    }
  }, [userId, currentWorkspaceId]);

  const addWorkspace = useCallback(async (name: string, type: string, icon?: string, institutionIcon?: string) => {
    if (!userId) return null;

    const sanitizedName = sanitizeWorkspaceName(name);
    if (!sanitizedName) {
      toast.error('Workspace name cannot be empty.');
      return null;
    }

    const { data, error } = await (supabase
      .from('workspaces' as any) as any)
      .insert({
        user_id: userId,
        name: sanitizedName,
        type: validateWorkspaceType(type),
        icon: icon ? icon.slice(0, MAX_ICON_LENGTH) : null,
        institution_icon: institutionIcon ? institutionIcon.slice(0, MAX_ICON_LENGTH) : null,
      })
      .select()
      .single();

    if (error) {
      toast.error('Unable to create workspace. Please try again.');
      return null;
    }

    if (data) {
      setWorkspaces(prev => [...prev, data as DbWorkspace]);
      setCurrentWorkspaceId((data as DbWorkspace).id);
      return data as DbWorkspace;
    }
    return null;
  }, [userId]);

  const selectWorkspace = useCallback((workspaceId: string) => {
    setCurrentWorkspaceId(workspaceId);
  }, []);

  return {
    workspaces,
    currentWorkspace,
    currentWorkspaceId,
    loading,
    addWorkspace,
    selectWorkspace,
  };
}
