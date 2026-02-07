-- Create table for persisting user tabs
CREATE TABLE public.user_tabs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  tabs JSONB NOT NULL DEFAULT '[]'::jsonb,
  active_tab_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Only one row per user
CREATE UNIQUE INDEX idx_user_tabs_user_id ON public.user_tabs (user_id);

-- Enable RLS
ALTER TABLE public.user_tabs ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Users can view own tabs" ON public.user_tabs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own tabs" ON public.user_tabs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own tabs" ON public.user_tabs FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own tabs" ON public.user_tabs FOR DELETE USING (auth.uid() = user_id);

-- Trigger for updated_at
CREATE TRIGGER update_user_tabs_updated_at
  BEFORE UPDATE ON public.user_tabs
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Add sort_order column to pages for manual ordering
ALTER TABLE public.pages ADD COLUMN sort_order INTEGER NOT NULL DEFAULT 0;