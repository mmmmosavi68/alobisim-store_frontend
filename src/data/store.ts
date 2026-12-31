import raw from "@/data/store-data.json";
import type { BlogPostRow, ProductRow } from "@/types/store";

const timestamp = new Date("2026-01-01T00:00:00.000Z");
export const PRODUCTS: ProductRow[] = raw.products.map((item, index) => ({
  ...item, id: index + 1, createdAt: timestamp,
})) as ProductRow[];
export const BLOG_POSTS: BlogPostRow[] = raw.posts.map((item, index) => ({
  ...item, id: index + 1, createdAt: timestamp,
})) as BlogPostRow[];

export function getProduct(slug: string) { return PRODUCTS.find((item) => item.slug === slug); }
export function getBlogPost(slug: string) { return BLOG_POSTS.find((item) => item.slug === slug); }
export function getRelatedProducts(product: ProductRow, limit = 4) {
  return PRODUCTS.filter((item) => item.id !== product.id && (item.categorySlug === product.categorySlug || item.brandSlug === product.brandSlug)).slice(0, limit);
}
export function getRelatedPosts(post: BlogPostRow, limit = 3) {
  return BLOG_POSTS.filter((item) => item.id !== post.id).slice(0, limit);
}
