/**
 * محتوای اسلایدر بالای صفحه اصلی.
 * برای تغییر متن یا تصویر هر اسلاید فقط همین فایل را ویرایش کنید.
 * عبارت‌هایی که بین *ستاره* هستند با رنگ گرادیان نمایش داده می‌شوند.
 */
export interface Tri {
  fa: string;
  en: string;
  ar: string;
}

export interface HeroSlide {
  id: string;
  /** تصویر پس‌زمینه در پوشه public */
  image: string;
  /** نقطه کانونی تصویر در موبایل (درصد افقی) */
  focus: string;
  /** محصول معرفی‌شده در اسلاید */
  productSlug: string;
  tab: Tri;
  badge: Tri;
  title: Tri;
  text: Tri;
  cta: Tri;
  href: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "mountain",
    image: "/images/hero/mountain.jpg",
    focus: "30%",
    productSlug: "motorola-dp1400-dmr",
    tab: { fa: "کوهستان", en: "Mountain", ar: "الجبال" },
    badge: {
      fa: "باند عملیاتی فعال · UHF / VHF / DMR TIER II",
      en: "ACTIVE CARRIER · UHF / VHF / DMR TIER II",
      ar: "نطاق تشغيلي نشط · UHF / VHF / DMR TIER II",
    },
    title: {
      fa: "ارتباط *بی‌وقفه* در سخت‌ترین *مختصات*",
      en: "Unbroken *Signal* Across Every *Terrain*",
      ar: "اتصال *بلا انقطاع* في أصعب *المواقع*",
    },
    text: {
      fa: "فروشگاه تخصصی بی‌سیم و واکی‌تاکی‌های دیجیتال DMR با اصالت تضمین‌شده و تنظیم فرکانس مهندسی در الوبیسیم.",
      en: "Your specialist store for genuine digital DMR radios, tested and tuned for mission-critical clarity.",
      ar: "متجر متخصص لأجهزة اللاسلكي الرقمية DMR الأصلية مع ضبط هندسي دقيق للترددات.",
    },
    cta: { fa: "ورود به کاتالوگ تجهیزات", en: "Explore Radio Catalog", ar: "تصفح كتالوج الأجهزة" },
    href: "/shop",
  },
  {
    id: "marine",
    image: "/images/hero/marine.jpg",
    focus: "32%",
    productSlug: "icom-ic-m37-marine",
    tab: { fa: "دریایی", en: "Marine", ar: "البحرية" },
    badge: {
      fa: "رادیو دریایی VHF · کانال اضطراری ۱۶",
      en: "MARINE VHF · EMERGENCY CHANNEL 16",
      ar: "لاسلكي بحري VHF · قناة الطوارئ 16",
    },
    title: {
      fa: "در دل *طوفان* هم صدایتان *می‌رسد*",
      en: "Heard Loud Through the *Fiercest Storm*",
      ar: "صوتك *يصل* حتى في قلب *العاصفة*",
    },
    text: {
      fa: "بی‌سیم‌های دریایی شناور و ضدآب با دسترسی فوری به کانال اضطراری؛ همراه مطمئن ناخدا و خدمه.",
      en: "Floating, waterproof marine radios with instant emergency access for captains and crews.",
      ar: "أجهزة بحرية عائمة ومقاومة للماء مع وصول فوري لقناة الطوارئ للقبطان والطاقم.",
    },
    cta: { fa: "تجهیزات دریایی", en: "Shop Marine Radios", ar: "الأجهزة البحرية" },
    href: "/product/icom-ic-m37-marine",
  },
  {
    id: "convoy",
    image: "/images/hero/convoy.jpg",
    focus: "18%",
    productSlug: "kenwood-tk7302-mobile",
    tab: { fa: "خودرویی", en: "Vehicle", ar: "المركبات" },
    badge: {
      fa: "بی‌سیم خودرویی · توان خروجی بالا",
      en: "MOBILE RADIO · HIGH OUTPUT POWER",
      ar: "لاسلكي المركبات · قدرة إرسال عالية",
    },
    title: {
      fa: "کاروان شما *یک‌صدا* تا انتهای *جاده*",
      en: "Your Convoy, *One Voice* to the End of the *Road*",
      ar: "قافلتك *بصوت واحد* حتى نهاية *الطريق*",
    },
    text: {
      fa: "بی‌سیم‌های خودرویی برای آفرود، ناوگان حمل‌ونقل و مسیرهای بدون آنتن موبایل با برد گسترده.",
      en: "Long-range mobile radios for off-road trips, transport fleets and routes without cell coverage.",
      ar: "أجهزة مركبات بمدى واسع للرحلات البرية وأساطيل النقل والطرق خارج التغطية.",
    },
    cta: { fa: "بی‌سیم‌های خودرویی", en: "Shop Mobile Radios", ar: "أجهزة المركبات" },
    href: "/product/kenwood-tk7302-mobile",
  },
  {
    id: "industry",
    image: "/images/hero/industry.jpg",
    focus: "36%",
    productSlug: "hytera-pd405-dmr",
    tab: { fa: "صنعتی", en: "Industrial", ar: "الصناعة" },
    badge: {
      fa: "ارتباط سازمانی · دیجیتال DMR",
      en: "ENTERPRISE COMMS · DIGITAL DMR",
      ar: "اتصالات المؤسسات · DMR الرقمي",
    },
    title: {
      fa: "فرمان *واضح* در دل *هیاهوی* کارخانه",
      en: "*Crystal-Clear* Commands Above the *Noise*",
      ar: "أوامر *واضحة* وسط *ضجيج* المصنع",
    },
    text: {
      fa: "رمزنگاری دیجیتال، حذف نویز و باتری شیفت کامل برای پالایشگاه، کارگاه عمرانی و تیم‌های حفاظتی.",
      en: "Digital encryption, noise suppression and full-shift batteries for plants, sites and security teams.",
      ar: "تشفير رقمي وعزل للضوضاء وبطارية تدوم وردية كاملة للمصانع والمواقع وفرق الأمن.",
    },
    cta: { fa: "تجهیزات صنعتی", en: "Shop Industrial Radios", ar: "الأجهزة الصناعية" },
    href: "/product/hytera-pd405-dmr",
  },
  {
    id: "nature",
    image: "/images/hero/nature.jpg",
    focus: "18%",
    productSlug: "midland-g9-pro-twin",
    tab: { fa: "طبیعت‌گردی", en: "Outdoor", ar: "الرحلات" },
    badge: {
      fa: "پک دوتایی · سفر و خانواده",
      en: "TWIN PACK · TRAVEL & FAMILY",
      ar: "طقم ثنائي · السفر والعائلة",
    },
    title: {
      fa: "هیچ‌کس در *طبیعت* از شما *دور* نمی‌شود",
      en: "No One Drifts *Out of Reach* in the *Wild*",
      ar: "لا أحد *يبتعد* عنكم في *الطبيعة*",
    },
    text: {
      fa: "واکی‌تاکی‌های سبک و ساده برای جنگل‌نوردی، کمپینگ و سفرهای گروهی؛ روشن کنید و صحبت کنید.",
      en: "Light, simple walkie-talkies for hiking, camping and group trips. Switch on and talk.",
      ar: "أجهزة خفيفة وسهلة للمشي والتخييم والرحلات الجماعية. شغّلها وتحدث.",
    },
    cta: { fa: "مشاهده پک خانوادگی", en: "View Family Pack", ar: "طقم العائلة" },
    href: "/product/midland-g9-pro-twin",
  },
];
