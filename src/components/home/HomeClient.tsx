"use client";

import type { BlogPostRow, ProductRow } from "@/types/store";
import type { BrandMeta, CategoryMeta } from "@/data/catalog";
import Hero from "./Hero";
import BrandMarquee from "./BrandMarquee";
import CategoryShowcase from "./CategoryShowcase";
import FeaturedShowcase from "./FeaturedShowcase";
import SignalDivider from "@/components/ui/SignalDivider";
import NewArrivalsRail from "./NewArrivalsRail";
import DiscoveryCollections from "./DiscoveryCollections";
import BestSellersRanked from "./BestSellersRanked";
import DealsAndTopology from "./DealsAndTopology";
import ProcessTimeline from "./ProcessTimeline";
import JournalPreview from "./JournalPreview";
import FinalCTA from "./FinalCTA";
import StorefrontBanners from "./StorefrontBanners";

export default function HomeClient({
  products,
  posts,
  categories,
  brands,
}: {
  products: ProductRow[];
  posts: BlogPostRow[];
  categories: CategoryMeta[];
  brands: BrandMeta[];
}) {
  return (
    <>
      <Hero />
      <BrandMarquee brands={brands} />
      <CategoryShowcase products={products} categories={categories} />
      <FeaturedShowcase products={products} />
      <StorefrontBanners placement={2} />
      <SignalDivider />
      <NewArrivalsRail products={products} />
      <DiscoveryCollections products={products} />
      <BestSellersRanked products={products} />
      <SignalDivider flip />
      <DealsAndTopology products={products} />
      <ProcessTimeline />
      <SignalDivider />
      <JournalPreview posts={posts} />
      <StorefrontBanners placement={3} />
      <FinalCTA />
    </>
  );
}
