import { useEffect } from "react";
import { RouterProvider, usePathname } from "@/lib/router";
import { ThemeProvider } from "@/context/ThemeContext";
import { LanguageProvider, useLang } from "@/i18n/LanguageContext";
import { AuthProvider } from "@/context/AuthContext";
import { StoreProvider, useStore } from "@/context/StoreContext";
import AppShell from "@/components/layout/AppShell";
import HomeClient from "@/components/home/HomeClient";
import ShopClient from "@/components/shop/ShopClient";
import ProductDetailClient from "@/components/shop/ProductDetailClient";
import CategoryClient from "@/components/shop/CategoryClient";
import BrandClient from "@/components/shop/BrandClient";
import BlogListClient from "@/components/pages/BlogListClient";
import BlogArticleClient from "@/components/pages/BlogArticleClient";
import AboutPage from "@/pages/AboutPage";
import ContactPage from "@/pages/ContactPage";
import AccountPage from "@/pages/AccountPage";
import CheckoutPage from "@/pages/CheckoutPage";
import NotFoundPage from "@/pages/NotFoundPage";
import { BLOG_POSTS, getBlogPost, getRelatedProducts } from "@/data/store";
import { IS_BACKEND_CONFIGURED } from "@/lib/apiClient";


function RouteView() {
  const pathname = usePathname();
  const { pick, t } = useLang();
  const { products, categories, brands, articles } = useStore();
  const posts = IS_BACKEND_CONFIGURED ? articles : BLOG_POSTS;

  useEffect(() => {
    const base = pick(
      "الوبیسیم | فروشگاه تخصصی بی‌سیم و تجهیزات رادیویی",
      "Alobisim | Professional Two-Way Radios & RF Hardware",
      "ألو بيسيم | متجر أجهزة الاتصال اللاسلكي الاحترافية"
    );
    if (pathname === "/") {
      document.title = base;
    } else if (pathname === "/shop") {
      document.title = `${t.nav.shop} | ${t.brand.name}`;
    } else if (pathname === "/blog") {
      document.title = `${t.nav.blog} | ${t.brand.name}`;
    } else if (pathname === "/about") {
      document.title = `${t.nav.about} | ${t.brand.name}`;
    } else if (pathname === "/contact") {
      document.title = `${t.nav.contact} | ${t.brand.name}`;
    } else if (pathname === "/account") {
      document.title = `${t.nav.account} | ${t.brand.name}`;
    } else if (pathname === "/checkout") {
      document.title = `${t.checkout.title.replace(/\*/g, "")} | ${t.brand.name}`;
    } else {
      document.title = base;
    }
  }, [pathname, pick, t]);

  if (pathname === "/") {
    return <HomeClient products={products} posts={posts} categories={categories} brands={brands} />;
  }

  if (pathname === "/shop") {
    return <ShopClient initialProducts={products} categories={categories} brands={brands} />;
  }

  if (pathname === "/blog") {
    return <BlogListClient posts={posts} />;
  }

  if (pathname === "/about") {
    return <AboutPage />;
  }

  if (pathname === "/contact") {
    return <ContactPage />;
  }

  if (pathname === "/account") {
    return <AccountPage />;
  }

  if (pathname === "/checkout") {
    return <CheckoutPage />;
  }

  if (pathname.startsWith("/product/")) {
    const slug = decodeURIComponent(pathname.slice("/product/".length));
    const product = products.find((item) => item.slug === slug);
    if (!product) return <NotFoundPage />;
    return (
      <ProductDetailClient
        product={product}
        related={getRelatedProducts(product, 4)}
      />
    );
  }

  if (pathname.startsWith("/category/")) {
    const slug = decodeURIComponent(pathname.slice("/category/".length));
    const category = categories.find((item) => item.slug === slug) || null;
    if (!category) return <NotFoundPage />;
    const items = products.filter((p) => p.categorySlug === category.slug);
    return <CategoryClient category={category} products={items} categories={categories} />;
  }

  if (pathname.startsWith("/brand/")) {
    const slug = decodeURIComponent(pathname.slice("/brand/".length));
    const brand = brands.find((item) => item.slug === slug) || null;
    if (!brand) return <NotFoundPage />;
    const items = products.filter((p) => p.brandSlug === brand.slug);
    return <BrandClient brand={brand} products={items} brands={brands} />;
  }

  if (pathname.startsWith("/blog/")) {
    const slug = decodeURIComponent(pathname.slice("/blog/".length));
    const post = posts.find((item) => item.slug === slug) ?? (!IS_BACKEND_CONFIGURED ? getBlogPost(slug) : undefined);
    if (!post) return <NotFoundPage />;
    return (
      <BlogArticleClient post={post} related={posts.filter((item) => item.slug !== post.slug).slice(0, 3)} />
    );
  }

  return <NotFoundPage />;
}

export default function App() {
  return (
    <RouterProvider>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <StoreProvider>
              <AppShell>
                <RouteView />
              </AppShell>
            </StoreProvider>
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </RouterProvider>
  );
}
