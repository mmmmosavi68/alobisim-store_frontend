import { apiRequest, IS_BACKEND_CONFIGURED } from "@/lib/apiClient";
import { BRANDS, CATEGORIES, type BrandMeta, type CategoryMeta } from "@/data/catalog";
import { HERO_SLIDES, type HeroSlide } from "@/data/heroSlides";
import { BLOG_POSTS, PRODUCTS } from "@/data/store";
import type { BlogPostRow, ProductRow } from "@/types/store";

const ENABLE_CATALOG_API =
  IS_BACKEND_CONFIGURED && import.meta.env.VITE_ENABLE_CATALOG_API === "true";

export interface ProductFilterParams {
  q?: string;
  category?: string;
  brand?: string;
  modulation?: string;
  inStockOnly?: boolean;
  licenseOnly?: boolean;
  discountedOnly?: boolean;
  maxPrice?: number;
  sort?: "featured" | "newest" | "price-asc" | "price-desc" | "rating";
  page?: number;
  pageSize?: number;
}

export interface ProductQueryResult {
  items: ProductRow[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  source: "api" | "local-fallback";
}

function applyLocalFilters(
  source: ProductRow[],
  params: ProductFilterParams
): ProductQueryResult {
  const q = (params.q || "").trim().toLowerCase();
  const category = params.category || "all";
  const brand = params.brand || "all";
  const modulation = params.modulation || "all";
  const maxPrice = params.maxPrice ?? 25_000_000;
  const sort = params.sort || "featured";
  const pageSize = Math.max(1, params.pageSize ?? 9);

  const filtered = source.filter((p) => {
    if (category !== "all" && p.categorySlug !== category) return false;
    if (brand !== "all" && p.brandSlug !== brand) return false;
    if (
      modulation !== "all" &&
      !p.modulation.toLowerCase().includes(modulation.toLowerCase())
    ) {
      return false;
    }
    if (params.inStockOnly && p.stock <= 0) return false;
    if (params.licenseOnly && !p.licenseFree) return false;
    if (params.discountedOnly && !p.discountPercent) return false;
    if (p.price > maxPrice) return false;
    if (q) {
      const hay =
        `${p.nameFa} ${p.nameEn} ${p.nameAr} ${p.brandName} ${p.categorySlug} ${p.freqBand} ${p.sku} ${p.shortFa} ${p.shortEn}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sort === "price-asc") return a.price - b.price;
    if (sort === "price-desc") return b.price - a.price;
    if (sort === "rating") return b.rating - a.rating;
    if (sort === "newest")
      return Number(b.isNewArrival) - Number(a.isNewArrival);
    return (
      Number(b.isFeatured) - Number(a.isFeatured) ||
      Number(b.isBestSeller) - Number(a.isBestSeller)
    );
  });

  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, params.page ?? 1), totalPages);
  const start = (page - 1) * pageSize;

  return {
    items: sorted.slice(start, start + pageSize),
    total,
    page,
    pageSize,
    totalPages,
    source: "local-fallback",
  };
}

export const catalogService = {
  isRemoteCatalogEnabled: ENABLE_CATALOG_API,

  async queryProducts(params: ProductFilterParams): Promise<ProductQueryResult> {
    if (ENABLE_CATALOG_API) {
      try {
        const search = new URLSearchParams();
        if (params.q) search.set("q", params.q);
        if (params.category && params.category !== "all")
          search.set("category", params.category);
        if (params.brand && params.brand !== "all")
          search.set("brand", params.brand);
        if (params.modulation && params.modulation !== "all")
          search.set("modulation", params.modulation);
        if (params.inStockOnly) search.set("inStockOnly", "true");
        if (params.licenseOnly) search.set("licenseOnly", "true");
        if (params.discountedOnly) search.set("discountedOnly", "true");
        if (params.maxPrice) search.set("maxPrice", String(params.maxPrice));
        if (params.sort) search.set("sort", params.sort);
        if (params.page) search.set("page", String(params.page));
        if (params.pageSize) search.set("pageSize", String(params.pageSize));

        const res = await apiRequest<ProductQueryResult>(
          `/api/v1/Products?${search.toString()}`
        );
        return { ...res, source: "api" };
      } catch {
        // Fall back to local presentation catalog only if catalog endpoint is unavailable
      }
    }

    return applyLocalFilters(PRODUCTS, params);
  },

  async searchProducts(query: string, limit = 6): Promise<ProductRow[]> {
    const res = await this.queryProducts({
      q: query,
      page: 1,
      pageSize: limit,
    });
    return res.items;
  },

  getCategories(): CategoryMeta[] {
    return CATEGORIES;
  },

  getBrands(): BrandMeta[] {
    return BRANDS;
  },

  getHeroSlides(): HeroSlide[] {
    return HERO_SLIDES;
  },

  getPosts(): BlogPostRow[] {
    return BLOG_POSTS;
  },
};
