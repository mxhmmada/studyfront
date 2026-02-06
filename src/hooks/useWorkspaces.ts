import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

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
    
    const { data, error } = await supabase
      .from('workspaces')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error fetching workspaces:', error);
      setLoading(false);
      return;
    }

    if (data && data.length > 0) {
      setWorkspaces(data);
      // Restore last selected workspace from localStorage
      const savedId = localStorage.getItem(`sf-workspace-${userId}`);
      if (savedId && data.some(w => w.id === savedId)) {
        setCurrentWorkspaceId(savedId);
      } else {
        setCurrentWorkspaceId(data[0].id);
      }
    } else {
      // Create default workspace for new user
      const { data: created, error: createError } = await supabase
        .from('workspaces')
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
        setWorkspaces([created]);
        setCurrentWorkspaceId(created.id);
      }
      if (createError) console.error('Error creating default workspace:', createError);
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

    const { data, error } = await supabase
      .from('workspaces')
      .insert({
        user_id: userId,
        name,
        type,
        icon: icon || null,
        institution_icon: institutionIcon || null,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating workspace:', error);
      return null;
    }

    if (data) {
      setWorkspaces(prev => [...prev, data]);
      setCurrentWorkspaceId(data.id);
      return data;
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
