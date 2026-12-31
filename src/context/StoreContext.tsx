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
import type { ProductRow } from "@/types/store";

export interface CartItem {
  productId: number;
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

interface StoreContextValue {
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
  updateQty: (productId: number, variantId: string, qty: number) => void;
  removeFromCart: (productId: number, variantId: string) => void;
  clearCart: () => void;
  toggleWishlist: (product: ProductRow) => void;
  isWishlisted: (productId: number) => boolean;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_KEY = "alobisim-cart";
const WISH_KEY = "alobisim-wishlist";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<ProductRow[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<ProductRow | null>(null);
  const [hydrated, setHydrated] = useState(false);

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

  const updateQty = useCallback((productId: number, variantId: string, qty: number) => {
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

  const removeFromCart = useCallback((productId: number, variantId: string) => {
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
    (productId: number) => wishlist.some((p) => p.id === productId),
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
