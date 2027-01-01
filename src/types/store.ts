export interface ProductSpecRow {
  labelFa: string; labelEn: string; labelAr: string;
  valueFa: string; valueEn: string; valueAr: string;
}
export interface ProductVariantOption {
  id: string; labelFa: string; labelEn: string; labelAr: string; priceDelta: number;
}
export interface OrderItemPayload {
  productId: string | number; slug: string; name: string; variantId: string;
  variantLabel: string; unitPrice: number; quantity: number; image: string;
}
export interface ProductRow {
  id: string | number; slug: string; sku: string; brandSlug: string; brandName: string; categorySlug: string;
  nameFa: string; nameEn: string; nameAr: string; shortFa: string; shortEn: string; shortAr: string;
  descFa: string; descEn: string; descAr: string; price: number; originalPrice: number | null;
  discountPercent: number | null; stock: number; rating: number; reviewCount: number;
  isFeatured: boolean; isNewArrival: boolean; isBestSeller: boolean; licenseFree: boolean;
  imagePrimary: string; imageSecondary: string; freqBand: string; powerOutput: string;
  channels: number; rangeKm: string; batteryMah: number; ipRating: string; modulation: string;
  specsJson: ProductSpecRow[]; variantsJson: ProductVariantOption[]; createdAt: Date;
}
export interface BlogPostRow {
  id: string | number; slug: string; categoryFa: string; categoryEn: string; categoryAr: string;
  dateFa: string; dateEn: string; dateAr: string; readMinutes: number;
  titleFa: string; titleEn: string; titleAr: string; excerptFa: string; excerptEn: string; excerptAr: string;
  contentFa: string; contentEn: string; contentAr: string; image: string; tagsJson: string[]; createdAt: Date;
}
export interface OrderRow {
  id: number; orderCode: string; customerName: string; phone: string; email: string | null;
  city: string; address: string; notes: string | null; itemsJson: OrderItemPayload[];
  totalAmount: number; status: string; createdAt: Date;
}
export interface InquiryRow {
  id: number; name: string; phone: string; email: string | null; subject: string; message: string; createdAt: Date;
}
