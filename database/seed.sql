INSERT INTO public.categories (name, color) VALUES ('Bills & Utilities', '#3B82F6') ON CONFLICT (name) DO NOTHING;
INSERT INTO public.categories (name, color) VALUES ('Education', '#0EA5E9') ON CONFLICT (name) DO NOTHING;
INSERT INTO public.categories (name, color) VALUES ('Entertainment', '#6366F1') ON CONFLICT (name) DO NOTHING;
INSERT INTO public.categories (name, color) VALUES ('Food & Dining', '#7C3AED') ON CONFLICT (name) DO NOTHING;
INSERT INTO public.categories (name, color) VALUES ('Health', '#EF4444') ON CONFLICT (name) DO NOTHING;
INSERT INTO public.categories (name, color) VALUES ('Other', '#64748B') ON CONFLICT (name) DO NOTHING;
INSERT INTO public.categories (name, color) VALUES ('Rent', '#EC4899') ON CONFLICT (name) DO NOTHING;
INSERT INTO public.categories (name, color) VALUES ('Shopping', '#F59E0B') ON CONFLICT (name) DO NOTHING;
INSERT INTO public.categories (name, color) VALUES ('Travel', '#14B8A6') ON CONFLICT (name) DO NOTHING;
