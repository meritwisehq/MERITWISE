import type { Metadata } from "next";
import { BLOG_POSTS } from "@/lib/data/blog-posts";
import { BlogIndexClient } from "@/components/blog/BlogIndexClient";

export const metadata: Metadata = {
  title: "Journal — Essays on Skills, Craft & Verified Credentials",
  description:
    "Editorial dispatches from MERITWISE on hiring standards, self-paced learning, engineering craft, data discipline, and verifiable certification.",
  alternates: { canonical: "/blog" },
};

export default function BlogPage() {
  return <BlogIndexClient posts={BLOG_POSTS} />;
}
