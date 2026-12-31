import type { Metadata } from "next";
import { BRAND, PRODUCTION_ORIGIN } from "@/lib/constants";
import { BLOG_POSTS } from "@/lib/data/blog-posts";
import { BlogIndexClient } from "@/components/blog/BlogIndexClient";

export const metadata: Metadata = {
  title: "Journal — Essays on Skills, Craft & Verified Credentials",
  description:
    "Editorial dispatches from MERITWISE on hiring standards, self-paced learning, engineering craft, data discipline, and verifiable certification.",
  alternates: { canonical: "/blog" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: `${PRODUCTION_ORIGIN}/blog`,
    siteName: BRAND.name,
    title: "MERITWISE Journal — Essays on Skills, Craft & Verified Credentials",
    description:
      "Editorial dispatches from MERITWISE on hiring standards, self-paced learning, engineering craft, data discipline, and verifiable certification.",
  },
  twitter: {
    card: "summary_large_image",
    title: "MERITWISE Journal — Essays on Skills, Craft & Verified Credentials",
    description:
      "Editorial dispatches from MERITWISE on hiring standards, self-paced learning, engineering craft, data discipline, and verifiable certification.",
  },
};

export default function BlogPage() {
  const blogJsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${PRODUCTION_ORIGIN}/blog#blog`,
    name: "MERITWISE Journal",
    description:
      "Essays on verified skills, engineering craft, design discipline, data analysis, and modern careers.",
    url: `${PRODUCTION_ORIGIN}/blog`,
    inLanguage: "en-IN",
    publisher: { "@id": `${PRODUCTION_ORIGIN}/#organization` },
    blogPost: BLOG_POSTS.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      description: post.standfirst,
      url: `${PRODUCTION_ORIGIN}/blog/${post.slug}`,
      datePublished: post.publishedAt,
      dateModified: post.publishedAt,
      articleSection: post.desk,
      image: post.coverImage ? `${PRODUCTION_ORIGIN}${post.coverImage}` : undefined,
      author: {
        "@type": "Organization",
        name: post.author,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogJsonLd) }}
      />
      <BlogIndexClient posts={BLOG_POSTS} />
    </>
  );
}
