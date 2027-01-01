import { apiRequest, IS_BACKEND_CONFIGURED } from "@/lib/apiClient";
import { BRANDS, CATEGORIES, type BrandMeta, type CategoryMeta } from "@/data/catalog";
import { HERO_SLIDES, type HeroSlide } from "@/data/heroSlides";
import { BLOG_POSTS, PRODUCTS } from "@/data/store";
import type { BlogPostRow, ProductRow } from "@/types/store";

export interface ProductFilterParams {
  q?: string; category?: string; brand?: string; modulation?: string; inStockOnly?: boolean;
  licenseOnly?: boolean; discountedOnly?: boolean; maxPrice?: number; sort?: "featured" | "newest" | "price-asc" | "price-desc" | "rating";
  page?: number; pageSize?: number;
}
export interface ProductQueryResult {
  items: ProductRow[]; total: number; page: number; pageSize: number; totalPages: number;
  source: "api" | "local-fallback";
}

type Translation = { name?: string; shortDescription?: string; description?: string };
type ProductTranslation = { slug?: string; brandSlug?: string; categorySlug?: string; fa?: Translation; en?: Translation; ar?: Translation; technical?: { freqBand?: string; powerOutput?: string; channels?: number; rangeKm?: string; batteryMah?: number; ipRating?: string; modulation?: string; licenseFree?: boolean; isBestSeller?: boolean; imageSecondary?: string | null } };
type ApiProduct = {
  id: string; name: string; slug: string; sku: string; shortDescription?: string | null;
  mainImageUrl?: string | null; brandName?: string | null; primaryCategoryName?: string | null;
  isFeatured: boolean; isNew: boolean; hasVariants: boolean; availableStock: number; inStock: boolean;
  averageRating: number; reviewCount: number;
  price?: { currency?: string; originalPrice?: number; effectivePrice?: number; sellingPrice?: number; discountedPrice?: number | null };
};
type Paged<T> = { items: T[]; totalCount: number; pageNumber: number; pageSize: number; totalPages: number };
type StorefrontHome = { publicSettings?: Array<{ key: string; value: string }> };

let translationCache: Record<string, ProductTranslation> | null = null;
async function getTranslations(): Promise<Record<string, ProductTranslation>> {
  if (translationCache) return translationCache;
  const result: Record<string, ProductTranslation> = {};
  try {
    const home = await apiRequest<StorefrontHome>("/api/v1/Storefront/home");
    for (const setting of home.publicSettings ?? []) {
      if (!setting.key.startsWith("CatalogProduct:")) continue;
      try {
        const parsed = JSON.parse(setting.value) as ProductTranslation;
        const slug = parsed.slug || setting.key.slice("CatalogProduct:".length);
        result[slug] = parsed;
      } catch { /* ignore a malformed optional translation row */ }
    }
  } catch { /* catalog endpoint remains usable even if optional homepage settings fail */ }
  translationCache = result;
  return result;
}

function toProductRow(item: ApiProduct, translations: Record<string, ProductTranslation>): ProductRow {
  const tr = translations[item.slug];
  const fallbackName = item.name || item.slug;
  const fa = tr?.fa, en = tr?.en, ar = tr?.ar;
  const currency = (item.price?.currency || "IRR").toUpperCase();
  const divisor = currency === "IRR" ? 10 : 1; // Storefront displays Toman; backend persists canonical Rial.
  const price = Number(item.price?.effectivePrice ?? item.price?.sellingPrice ?? 0) / divisor;
  const original = Number(item.price?.originalPrice ?? price) / divisor;
  const discount = original > price && original > 0 ? Math.round((1 - price / original) * 100) : null;
  return {
    id: item.id,
    slug: item.slug,
    sku: item.sku,
    brandSlug: tr?.brandSlug || "",
    brandName: item.brandName || "",
    categorySlug: tr?.categorySlug || "",
    // Persian is the canonical database language; never let an old optional translation override DB edits.
    nameFa: fallbackName || fa?.name || "",
    nameEn: en?.name || fallbackName,
    nameAr: ar?.name || fallbackName,
    shortFa: item.shortDescription || fa?.shortDescription || "",
    shortEn: en?.shortDescription || item.shortDescription || "",
    shortAr: ar?.shortDescription || item.shortDescription || "",
    descFa: item.shortDescription || fa?.description || "",
    descEn: en?.description || item.shortDescription || "",
    descAr: ar?.description || item.shortDescription || "",
    price,
    originalPrice: original > price ? original : null,
    discountPercent: discount,
    stock: item.availableStock ?? 0,
    rating: item.averageRating ?? 0,
    reviewCount: item.reviewCount ?? 0,
    isFeatured: Boolean(item.isFeatured),
    isNewArrival: Boolean(item.isNew),
    isBestSeller: Boolean(tr?.technical?.isBestSeller),
    licenseFree: Boolean(tr?.technical?.licenseFree),
    imagePrimary: item.mainImageUrl || "/images/products/handheld-dmr.png",
    imageSecondary: tr?.technical?.imageSecondary || "",
    freqBand: tr?.technical?.freqBand || "",
    powerOutput: tr?.technical?.powerOutput || "",
    channels: tr?.technical?.channels || 0,
    rangeKm: tr?.technical?.rangeKm || "",
    batteryMah: tr?.technical?.batteryMah || 0,
    ipRating: tr?.technical?.ipRating || "",
    modulation: tr?.technical?.modulation || "",
    specsJson: [],
    variantsJson: [],
    createdAt: new Date(),
  };
}

function applyLocalFilters(source: ProductRow[], params: ProductFilterParams): ProductQueryResult {
  const q = (params.q || "").trim().toLowerCase();
  const filtered = source.filter((p) => {
    if (params.category && params.category !== "all" && p.categorySlug !== params.category) return false;
    if (params.brand && params.brand !== "all" && p.brandSlug !== params.brand) return false;
    if (params.inStockOnly && p.stock <= 0) return false;
    if (params.licenseOnly && !p.licenseFree) return false;
    if (params.discountedOnly && !p.discountPercent) return false;
    if (params.modulation && params.modulation !== "all" && !p.modulation.toLowerCase().includes(params.modulation.toLowerCase())) return false;
    if (params.maxPrice !== undefined && p.price > params.maxPrice) return false;
    return !q || `${p.nameFa} ${p.nameEn} ${p.nameAr} ${p.brandName} ${p.sku}`.toLowerCase().includes(q);
  });
  const sort = params.sort || "featured";
  const sorted = [...filtered].sort((a, b) => {
    if (sort === "price-asc") return a.price - b.price;
    if (sort === "price-desc") return b.price - a.price;
    if (sort === "rating") return b.rating - a.rating;
    if (sort === "newest") return Number(b.isNewArrival) - Number(a.isNewArrival);
    return Number(b.isFeatured) - Number(a.isFeatured) || Number(b.isBestSeller) - Number(a.isBestSeller);
  });
  const pageSize = Math.max(1, params.pageSize ?? 9);
  const page = Math.min(Math.max(1, params.page ?? 1), Math.max(1, Math.ceil(sorted.length / pageSize)));
  return { items: sorted.slice((page - 1) * pageSize, page * pageSize), total: sorted.length, page, pageSize, totalPages: Math.max(1, Math.ceil(sorted.length / pageSize)), source: "local-fallback" };
}

export const catalogService = {
  isRemoteCatalogEnabled: IS_BACKEND_CONFIGURED,
  async queryProducts(params: ProductFilterParams): Promise<ProductQueryResult> {
    if (IS_BACKEND_CONFIGURED) {
      try {
        const query = new URLSearchParams();
        query.set("PageNumber", "1");
        query.set("PageSize", "100");
        if (params.q) query.set("Search", params.q);
        if (params.category && params.category !== "all") query.set("CategorySlug", params.category);
        if (params.brand && params.brand !== "all") query.set("BrandSlug", params.brand);
        if (params.inStockOnly) query.set("InStockOnly", "true");
        if (params.maxPrice !== undefined) query.set("MaxPrice", String(params.maxPrice * 10)); // UI filter is Toman; API stores Rial.
        if (params.sort === "price-asc" || params.sort === "price-desc") {
          query.set("SortBy", "price"); query.set("SortDirection", params.sort === "price-asc" ? "asc" : "desc");
        } else if (params.sort === "newest") query.set("SortBy", "created");
        const [page, translations] = await Promise.all([
          apiRequest<Paged<ApiProduct>>(`/api/v1/Products?${query.toString()}`),
          getTranslations(),
        ]);
        const filtered = applyLocalFilters((page.items ?? []).map((item) => toProductRow(item, translations)), params);
        return { ...filtered, source: "api" };
      } catch (error) {
        // Do not silently show stale bundled products when the backend is configured.
        // A fallback here made database edits appear to have no effect.
        console.error("AloBisim API catalog request failed.", error);
        throw error;
      }
    }
    return applyLocalFilters(PRODUCTS, params);
  },
  async searchProducts(query: string, limit = 6) {
    return (await this.queryProducts({ q: query, page: 1, pageSize: limit })).items;
  },
  async getCatalogMeta(): Promise<{ categories: CategoryMeta[]; brands: BrandMeta[] }> {
    if (!IS_BACKEND_CONFIGURED) return { categories: CATEGORIES, brands: BRANDS };
    try {
      type CategoryDto = { name: string; slug: string; description?: string | null };
      type BrandDto = { name: string; slug: string; description?: string | null };
      const [categoryRows, brandPage] = await Promise.all([
        apiRequest<CategoryDto[]>("/api/v1/Categories"),
        apiRequest<Paged<BrandDto>>("/api/v1/Brands?page=1&pageSize=100"),
      ]);
      const categories = (categoryRows ?? []).map((row) => {
        const known = CATEGORIES.find((item) => item.slug === row.slug);
        return known ?? { slug: row.slug, nameFa: row.name, nameEn: row.name, nameAr: row.name, descFa: row.description || "", descEn: row.description || "", descAr: row.description || "", freqLabel: row.slug.toUpperCase(), terrain: "industrial" as const, accent: "amber" as const };
      });
      const brands = (brandPage?.items ?? []).map((row) => {
        const known = BRANDS.find((item) => item.slug === row.slug);
        return known ?? { slug: row.slug, name: row.name, originFa: "", originEn: "", originAr: "", taglineFa: row.name, taglineEn: row.name, taglineAr: row.name, descFa: row.description || "", descEn: row.description || "", descAr: row.description || "", specialty: "", founded: "" };
      });
      return { categories, brands };
    } catch (error) {
      console.error("AloBisim category/brand API request failed.", error);
      throw error;
    }
  },
  getCategories(): CategoryMeta[] { return CATEGORIES; },
  getBrands(): BrandMeta[] { return BRANDS; },
  getHeroSlides(): HeroSlide[] { return HERO_SLIDES; },
  getPosts(): BlogPostRow[] { return BLOG_POSTS; },
};
