"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { BlogPostRow, ProductRow } from "@/types/store";
import { BLOG_POSTS } from "@/data/store";
import { PRODUCTS } from "@/data/store";
import { catalogService } from "@/services/catalogService";
import { apiRequest, IS_BACKEND_CONFIGURED } from "@/lib/apiClient";
import { BRANDS, CATEGORIES, type BrandMeta, type CategoryMeta } from "@/data/catalog";

export interface CartItem {
  productId: string | number;
  slug: string;
  nameFa: string;
  nameEn: string;
  nameAr: string;
  brandName: string;
  image: string;
  variantId: string;
  variantLabelFa: string;
  variantLabelEn: string;
  variantLabelAr: string;
  unitPrice: number;
  quantity: number;
  maxStock: number;
}

export interface StorefrontSlider {
  id: string;
  title: string;
  subtitle?: string | null;
  buttonText?: string | null;
  imageUrl: string;
  mobileImageUrl?: string | null;
  targetUrl?: string | null;
  displayOrder: number;
}
export interface StorefrontBanner {
  id: string; title: string; subtitle?: string | null; imageUrl: string;
  mobileImageUrl?: string | null; targetUrl?: string | null; placement: number; displayOrder: number;
}
export interface StoreContactInfo {
  title?: string; phone?: string | null; supportPhone?: string | null; email?: string | null;
  address?: string | null; workingHours?: string | null; instagramUrl?: string | null;
  telegramUrl?: string | null; whatsAppNumber?: string | null;
}
interface StoreContextValue {
  products: ProductRow[];
  categories: CategoryMeta[];
  brands: BrandMeta[];
  catalogLoading: boolean;
  siteSettings: Record<string, string>;
  sliders: StorefrontSlider[];
  banners: StorefrontBanner[];
  contactInfo: StoreContactInfo | null;
  articles: BlogPostRow[];
  cart: CartItem[];
  wishlist: ProductRow[];
  cartCount: number;
  cartSubtotal: number;
  cartOpen: boolean;
  setCartOpen: (v: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (v: boolean) => void;
  quickViewProduct: ProductRow | null;
  setQuickViewProduct: (p: ProductRow | null) => void;
  addToCart: (product: ProductRow, variantId?: string, qty?: number) => void;
  updateQty: (productId: string | number, variantId: string, qty: number) => void;
  removeFromCart: (productId: string | number, variantId: string) => void;
  clearCart: () => void;
  toggleWishlist: (product: ProductRow) => void;
  isWishlisted: (productId: string | number) => boolean;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_KEY = "alobisim-cart";
const WISH_KEY = "alobisim-wishlist";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<ProductRow[]>(IS_BACKEND_CONFIGURED ? [] : PRODUCTS);
  const [categories, setCategories] = useState<CategoryMeta[]>(IS_BACKEND_CONFIGURED ? [] : CATEGORIES);
  const [brands, setBrands] = useState<BrandMeta[]>(IS_BACKEND_CONFIGURED ? [] : BRANDS);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [siteSettings, setSiteSettings] = useState<Record<string, string>>({});
  const [sliders, setSliders] = useState<StorefrontSlider[]>([]);
  const [banners, setBanners] = useState<StorefrontBanner[]>([]);
  const [contactInfo, setContactInfo] = useState<StoreContactInfo | null>(null);
  const [articles, setArticles] = useState<BlogPostRow[]>(IS_BACKEND_CONFIGURED ? [] : BLOG_POSTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<ProductRow[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<ProductRow | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      catalogService.queryProducts({ page: 1, pageSize: 100, sort: "featured" }).catch((error) => { console.error("Could not load products from API", error); return null; }),
      catalogService.getCatalogMeta().catch((error) => { console.error("Could not load catalog metadata from API", error); return null; }),
      IS_BACKEND_CONFIGURED ? apiRequest<any>("/api/v1/Storefront/home").catch((error) => { console.error("Could not load storefront content from API", error); return null; }) : Promise.resolve(null),
    ])
      .then(([result, meta, home]) => {
        if (!active) return;
        if (result?.source === "api") setProducts(result.items);
        if (meta) { setCategories(meta.categories); setBrands(meta.brands); }
        if (home) {
          const settings: Record<string, string> = {};
          for (const item of home.publicSettings ?? []) settings[item.key] = item.value;
          setSiteSettings(settings);
          setSliders((home.sliders ?? []).filter((item: any) => item.isActive !== false).sort((a: any, b: any) => a.displayOrder - b.displayOrder));
          setBanners((home.banners ?? []).filter((item: any) => item.isActive !== false).sort((a: any, b: any) => a.displayOrder - b.displayOrder));
          setContactInfo(home.contactInfo ?? null);
          if (Array.isArray(home.latestArticles)) {
            setArticles(home.latestArticles.map((item: any) => {
              const published = item.publishedAtUtc ? new Date(item.publishedAtUtc) : new Date();
              const date = published.toLocaleDateString();
              const content = item.content ?? item.summary ?? "";
              return {
                id: item.id, slug: item.slug,
                categoryFa: item.categoryName ?? "مجله فنی", categoryEn: item.categoryName ?? "Technical journal", categoryAr: item.categoryName ?? "المجلة الفنية",
                dateFa: date, dateEn: date, dateAr: date, readMinutes: Math.max(1, Math.ceil(content.length / 900)),
                titleFa: item.title, titleEn: item.title, titleAr: item.title,
                excerptFa: item.summary ?? "", excerptEn: item.summary ?? "", excerptAr: item.summary ?? "",
                contentFa: content, contentEn: content, contentAr: content,
                image: item.coverImageUrl || "/images/blog/dmr-vs-analog.png", tagsJson: [], createdAt: published,
              } as BlogPostRow;
            }));
          }
        }
      })
      .catch((error) => console.error("Could not load catalog from API", error))
      .finally(() => { if (active) setCatalogLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    try {
      const c = localStorage.getItem(CART_KEY);
      if (c) {
        const parsed = JSON.parse(c) as CartItem[];
        setCart(
          Array.isArray(parsed)
            ? parsed.map((i) => ({
                ...i,
                maxStock: typeof i.maxStock === "number" ? i.maxStock : 99,
              }))
            : []
        );
      }
      const w = localStorage.getItem(WISH_KEY);
      if (w) setWishlist(JSON.parse(w));
    } catch {
      // ignore parse errors
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISH_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist, hydrated]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const addToCart = useCallback(
    (product: ProductRow, variantId?: string, qty = 1) => {
      if (product.stock <= 0) return;

      const variants = product.variantsJson || [];
      const chosen =
        variants.find((v) => v.id === variantId) ||
        variants[0] || {
          id: "std",
          labelFa: "نسخه استاندارد",
          labelEn: "Standard Kit",
          labelAr: "النسخة القياسية",
          priceDelta: 0,
        };

      const unitPrice = product.price + (chosen.priceDelta || 0);
      const maxStock = Math.max(1, product.stock);

      setCart((prev) => {
        const idx = prev.findIndex(
          (i) => i.productId === product.id && i.variantId === chosen.id
        );
        if (idx >= 0) {
          const copy = [...prev];
          const nextQty = Math.min(maxStock, copy[idx].quantity + qty);
          copy[idx] = { ...copy[idx], quantity: nextQty, maxStock };
          return copy;
        }
        return [
          ...prev,
          {
            productId: product.id,
            slug: product.slug,
            nameFa: product.nameFa,
            nameEn: product.nameEn,
            nameAr: product.nameAr,
            brandName: product.brandName,
            image: product.imagePrimary,
            variantId: chosen.id,
            variantLabelFa: chosen.labelFa,
            variantLabelEn: chosen.labelEn,
            variantLabelAr: chosen.labelAr,
            unitPrice,
            quantity: Math.min(maxStock, Math.max(1, qty)),
            maxStock,
          },
        ];
      });
    },
    []
  );

  const updateQty = useCallback((productId: string | number, variantId: string, qty: number) => {
    setCart((prev) => {
      if (qty <= 0) {
        return prev.filter((i) => !(i.productId === productId && i.variantId === variantId));
      }
      return prev.map((i) => {
        if (i.productId === productId && i.variantId === variantId) {
          const capped = Math.min(i.maxStock || 99, qty);
          return { ...i, quantity: capped };
        }
        return i;
      });
    });
  }, []);

  const removeFromCart = useCallback((productId: string | number, variantId: string) => {
    setCart((prev) =>
      prev.filter((i) => !(i.productId === productId && i.variantId === variantId))
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback((product: ProductRow) => {
    setWishlist((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) return prev.filter((p) => p.id !== product.id);
      return [product, ...prev];
    });
  }, []);

  const isWishlisted = useCallback(
    (productId: string | number) => wishlist.some((p) => p.id === productId),
    [wishlist]
  );

  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0),
    [cart]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      products,
      categories,
      brands,
      catalogLoading,
      siteSettings,
      sliders,
      banners,
      contactInfo,
      articles,
      cart,
      wishlist,
      cartCount,
      cartSubtotal,
      cartOpen,
      setCartOpen,
      searchOpen,
      setSearchOpen,
      quickViewProduct,
      setQuickViewProduct,
      addToCart,
      updateQty,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
    }),
    [
      products,
      categories,
      brands,
      catalogLoading,
      siteSettings,
      sliders,
      banners,
      contactInfo,
      articles,
      cart,
      wishlist,
      cartCount,
      cartSubtotal,
      cartOpen,
      searchOpen,
      quickViewProduct,
      addToCart,
      updateQty,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
