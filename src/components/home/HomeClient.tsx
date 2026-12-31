"use client";

import type { BlogPostRow, ProductRow } from "@/types/store";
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

export default function HomeClient({
  products,
  posts,
}: {
  products: ProductRow[];
  posts: BlogPostRow[];
}) {
  return (
    <>
      <Hero />
      <BrandMarquee />
      <CategoryShowcase products={products} />
      <FeaturedShowcase products={products} />
      <SignalDivider />
      <NewArrivalsRail products={products} />
      <DiscoveryCollections products={products} />
      <BestSellersRanked products={products} />
      <SignalDivider flip />
      <DealsAndTopology products={products} />
      <ProcessTimeline />
      <SignalDivider />
      <JournalPreview posts={posts} />
      <FinalCTA />
    </>
  );
}
