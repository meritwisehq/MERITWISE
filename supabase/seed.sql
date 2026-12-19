-- =============================================================================
-- MERITWISE Isolated Development Seed Fixtures ONLY
-- DO NOT run in production. Matches MERITWISE/examples/course.draft.json format.
-- =============================================================================

insert into public.categories (slug, name, description, sort_order) values
  ('web-development', 'Web Development', 'Accessible, resilient web engineering fundamentals.', 1),
  ('data-analytics', 'Data & Analytics', 'Structured thinking, SQL, and measurable reporting.', 2),
  ('product-design', 'Product Design', 'Typography, hierarchy, and human-centered interfaces.', 3),
  ('career-foundations', 'Career Foundations', 'Communication, systems reasoning, and engineering craft.', 4)
on conflict (slug) do nothing;

insert into public.instructors (slug, full_name, headline, bio) values
  ('dev-fixture-instructor', 'Sample Faculty (Dev Fixture)', 'Curriculum Author — Development Environment', 'Editable fixture profile used solely for local development and automated testing.')
on conflict (slug) do nothing;
