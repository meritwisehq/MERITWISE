import { revalidatePath } from "next/cache";

/**
 * Invalidates all public and admin catalogue routes immediately after
 * any school, category, course, or curriculum mutation.
 */
export function revalidateCataloguePaths(extraSlug?: string | null) {
  const paths = ["/", "/courses", "/sitemap.xml", "/admin", "/dashboard"];
  for (const p of paths) {
    try {
      revalidatePath(p);
    } catch {
      // Ignore outside request context
    }
  }
  if (extraSlug) {
    try {
      revalidatePath(`/course/${extraSlug}`);
    } catch {
      // Ignore
    }
  }
}
