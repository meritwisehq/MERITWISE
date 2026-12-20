-- =============================================================================
-- MERITWISE Migration 0004: Fix anon RLS evaluation of staff helper functions
-- Ensures public SELECT queries evaluate safely (returning false for anon)
-- without raising PostgreSQL 42501 permission denied errors, and scopes all
-- staff write policies strictly to the authenticated role.
-- =============================================================================

grant execute on function public.mw_is_staff() to anon, authenticated;
grant execute on function public.mw_has_role(text[]) to anon, authenticated;

drop policy if exists "schools_staff_write" on public.schools;
create policy "schools_staff_write" on public.schools
  for all to authenticated
  using (public.mw_has_role(array['super_admin','admin','course_manager']))
  with check (public.mw_has_role(array['super_admin','admin','course_manager']));

drop policy if exists "categories_staff_write" on public.categories;
create policy "categories_staff_write" on public.categories
  for all to authenticated
  using (public.mw_has_role(array['super_admin','admin','course_manager']))
  with check (public.mw_has_role(array['super_admin','admin','course_manager']));

drop policy if exists "courses_staff_write" on public.courses;
create policy "courses_staff_write" on public.courses
  for all to authenticated
  using (public.mw_has_role(array['super_admin','admin','course_manager','editor']))
  with check (public.mw_has_role(array['super_admin','admin','course_manager','editor']));

drop policy if exists "course_stages_staff_write" on public.course_stages;
create policy "course_stages_staff_write" on public.course_stages
  for all to authenticated
  using (public.mw_has_role(array['super_admin','admin','course_manager','editor']))
  with check (public.mw_has_role(array['super_admin','admin','course_manager','editor']));

drop policy if exists "modules_staff_write" on public.modules;
create policy "modules_staff_write" on public.modules
  for all to authenticated
  using (public.mw_has_role(array['super_admin','admin','course_manager','editor']))
  with check (public.mw_has_role(array['super_admin','admin','course_manager','editor']));

drop policy if exists "submodules_staff_write" on public.submodules;
create policy "submodules_staff_write" on public.submodules
  for all to authenticated
  using (public.mw_has_role(array['super_admin','admin','course_manager','editor']))
  with check (public.mw_has_role(array['super_admin','admin','course_manager','editor']));

drop policy if exists "module_quizzes_staff_write" on public.module_quizzes;
create policy "module_quizzes_staff_write" on public.module_quizzes
  for all to authenticated
  using (public.mw_has_role(array['super_admin','admin','course_manager','assessment_manager']))
  with check (public.mw_has_role(array['super_admin','admin','course_manager','assessment_manager']));

drop policy if exists "course_resources_staff_write" on public.course_resources;
create policy "course_resources_staff_write" on public.course_resources
  for all to authenticated
  using (public.mw_has_role(array['super_admin','admin','course_manager','editor']))
  with check (public.mw_has_role(array['super_admin','admin','course_manager','editor']));
