
-- Add is_favorite column to pages table
ALTER TABLE public.pages ADD COLUMN is_favorite boolean NOT NULL DEFAULT false;

-- Create index for faster favorite queries
CREATE INDEX idx_pages_is_favorite ON public.pages (user_id, workspace_id, is_favorite) WHERE is_favorite = true;
