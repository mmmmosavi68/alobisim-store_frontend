import { useStore } from "@/context/StoreContext";

export default function StorefrontBanners({ placement }: { placement?: number }) {
  const { banners } = useStore();
  const visible = banners.filter((item) => placement === undefined ? item.placement === 2 || item.placement === 3 : item.placement === placement);
  if (!visible.length) return null;
  return <section className="mx-auto max-w-7xl space-y-5 px-6 py-8">
    {visible.map((banner) => <a key={banner.id} href={banner.targetUrl || "/shop"} className="group block overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)]">
      <img src={banner.imageUrl} alt={banner.title} loading="lazy" className="max-h-[420px] w-full object-cover transition-transform duration-700 group-hover:scale-[1.015]" />
      {(banner.title || banner.subtitle) && <div className="px-5 py-4"><h2 className="font-extrabold text-[var(--fg)]">{banner.title}</h2>{banner.subtitle && <p className="mt-1 text-sm text-[var(--muted)]">{banner.subtitle}</p>}</div>}
    </a>)}
  </section>;
}
