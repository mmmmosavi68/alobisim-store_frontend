export interface BrandMeta {
  slug: string;
  name: string;
  originFa: string;
  originEn: string;
  originAr: string;
  taglineFa: string;
  taglineEn: string;
  taglineAr: string;
  descFa: string;
  descEn: string;
  descAr: string;
  specialty: string;
  founded: string;
}

export interface CategoryMeta {
  slug: string;
  nameFa: string;
  nameEn: string;
  nameAr: string;
  descFa: string;
  descEn: string;
  descAr: string;
  freqLabel: string;
  terrain: "urban" | "alpine" | "marine" | "industrial" | "vehicle" | "compact";
  accent: "amber" | "emerald" | "ice";
}

export const BRANDS: BrandMeta[] = [
  {
    slug: "motorola",
    name: "Motorola",
    originFa: "ایالات متحده / مالزی",
    originEn: "USA / Malaysia",
    originAr: "الولايات المتحدة / ماليزيا",
    taglineFa: "استاندارد طلایی ارتباطات رادیویی صنعتی و سازمانی",
    taglineEn: "The Industrial Standard in Mission-Critical Radio",
    taglineAr: "المعيار الذهبي للاتصالات اللاسلكية الصناعية والمؤسسية",
    descFa:
      "موتورولا سولوشنز پیشگام سیستم‌های دیجیتال DMR، واکی‌تاکی‌های ضدآب و تجهیزات ارتباطی مقاوم برای پروژه‌های صنعتی، حفاظتی و کوهستانی است.",
    descEn:
      "Motorola Solutions pioneers digital DMR systems, IP-rated waterproof handhelds, and mission-critical radio hardware engineered for extreme reliability.",
    descAr:
      "تعد موتورولا سولوشنز رائدة في أنظمة DMR الرقمية وأجهزة الاتصال المقاومة للماء والمصممة للمشاريع الصناعية والأمنية.",
    specialty: "DMR Tier II / IP67",
    founded: "1928",
  },
  {
    slug: "kenwood",
    name: "Kenwood",
    originFa: "ژاپن / مالزی",
    originEn: "Japan / Malaysia",
    originAr: "اليابان / ماليزيا",
    taglineFa: "شفافیت صوتی مهندسی ژاپن و پایداری در ناوگان خودرویی",
    taglineEn: "Japanese Audio Clarity & Fleet Mobile Reliability",
    taglineAr: "نقاء صوتي بهندسة يابانية واستقرار لأساطيل المركبات",
    descFa:
      "تجهیزات بی‌سیم کنوود به‌دلیل کیفیت صدای شفاف، شاسی فلزی مستحکم و عملکرد بی‌وقفه در بی‌سیم‌های دستی و خودرویی شهرت جهانی دارند.",
    descEn:
      "Kenwood transceivers are renowned worldwide for crisp vocal intelligibility, rugged die-cast chassis construction, and dependable fleet vehicle operation.",
    descAr:
      "تشتهر أجهزة كينوود بجودة الصوت الفائقة والهيكل المعدني المتين والأداء المستمر في الأجهزة اليدوية والمركبات.",
    specialty: "Analog & Fleet UHF/VHF",
    founded: "1946",
  },
  {
    slug: "baofeng",
    name: "Baofeng",
    originFa: "چین",
    originEn: "China",
    originAr: "الصين",
    taglineFa: "کارایی دوباند با ارزش خرید استثنایی و پشتیبانی گسترده",
    taglineEn: "Dual-Band Versatility with Unmatched Value",
    taglineAr: "أداء ثنائي النطاق بقيمة استثنائية ودعم واسع",
    descFa:
      "بائوفنگ با ارائه رادیوهای دو باند VHF/UHF و مدل‌های مقاوم IP67، محبوب‌ترین انتخاب تیم‌های کوهنوردی، پیمانکاران و کاربری‌های اقتصادی است.",
    descEn:
      "Baofeng delivers versatile dual-band VHF/UHF transceivers and IP67 rugged units favored by mountaineering teams, field crews, and cost-conscious operators.",
    descAr:
      "تقدم باوفنغ أجهزة إرسال واستقبال ثنائية النطاق VHF/UHF وموديلات مقاومة للماء تحظى بشعبية واسعة لدى فرق التسلق والمقاولين.",
    specialty: "Dual-Band VHF/UHF",
    founded: "2001",
  },
  {
    slug: "hytera",
    name: "Hytera",
    originFa: "شنژن",
    originEn: "Shenzhen",
    originAr: "شنتشن",
    taglineFa: "نسل جدید فناوری دیجیتال DMR و رمزنگاری سازمانی",
    taglineEn: "Next-Generation DMR Digital & Enterprise Encryption",
    taglineAr: "الجيل الجديد من تقنية DMR الرقمية والتشفير المؤسسي",
    descFa:
      "هایترا یکی از برترین تولیدکنندگان تجهیزات مخابراتی دیجیتال DMR و TDMA با تمرکز بر شارژدهی طولانی، حذف نویز هوشمند و ارتباطات امن سازمانی است.",
    descEn:
      "Hytera is a global leader in DMR TDMA digital communications, delivering extended battery life, intelligent noise suppression, and secure fleet networking.",
    descAr:
      "تعد هايترا من أبرز الشركات المصنعة لمعدات الاتصالات الرقمية DMR مع تركيز على عمر البطارية الطويل وعزل الضوضاء الذكي.",
    specialty: "TDMA Digital DMR",
    founded: "1993",
  },
  {
    slug: "icom",
    name: "ICOM",
    originFa: "اوساکا، ژاپن",
    originEn: "Osaka, Japan",
    originAr: "أوساكا، اليابان",
    taglineFa: "تخصص بی‌رقیب در بی‌سیم‌های دریایی شناور و هوانوردی",
    taglineEn: "Unmatched Mastery in Floating Marine & Aviation RF",
    taglineAr: "تخصص لا مثيل له في الأجهزة البحرية العائمة والطيران",
    descFa:
      "آیکام ژاپن مرجع جهانی رادیوهای VHF دریایی شناور با استانداردهای IP57، فناوری تخلیه آب AquaQuake و دسترسی فوری به کانال ۱۶ اضطراری است.",
    descEn:
      "ICOM Japan sets the maritime benchmark with floating VHF marine transceivers, AquaQuake water-draining speakers, and instant Channel 16 emergency access.",
    descAr:
      "تعد آيكوم اليابان المرجع العالمي لأجهزة VHF البحرية العائمة مع تقنية تصريف المياه AquaQuake والوصول الفوري لقناة الطوارئ 16.",
    specialty: "Marine VHF / AquaQuake",
    founded: "1954",
  },
  {
    slug: "yaesu",
    name: "YAESU",
    originFa: "توکیو، ژاپن",
    originEn: "Tokyo, Japan",
    originAr: "طوكيو، اليابان",
    taglineFa: "دقت فرکانسی رادیوآماتور و بدنه مهندسی‌شده",
    taglineEn: "Amateur Radio Precision & Rugged Engineering",
    taglineAr: "دقة الترددات للهواة وهندسة متينة",
    descFa:
      "یاسو با تاریخچه‌ای درخشان در تجهیزات رادیوآماتور، فرستنده‌گیرنده‌های دو باند با حساسیت گیرندگی بالا و استحکام نظامی MIL-STD-810 ارائه می‌دهد.",
    descEn:
      "Yaesu builds high-sensitivity dual-band transceivers with MIL-STD-810 durability and precision tuning trusted by expedition and amateur operators.",
    descAr:
      "تقدم يايسو أجهزة إرسال واستقبال ثنائية النطاق بحساسية عالية ومتانة عسكرية MIL-STD-810.",
    specialty: "Dual-Band MIL-STD",
    founded: "1956",
  },
  {
    slug: "midland",
    name: "Midland",
    originFa: "ایتالیا / آمریکا",
    originEn: "Italy / USA",
    originAr: "إيطاليا / أمريكا",
    taglineFa: "همراه مطمئن سفرهای گروهی، خانوادگی و طبیعت‌گردی",
    taglineEn: "Trusted Companion for Travel, Family & Outdoor Groups",
    taglineAr: "الرفيق الموثوق للرحلات الجماعية والعائلية والاستكشاف",
    descFa:
      "میدلند با تمرکز بر کاربری آسان، ایمنی سفر و استاندارد PMR446، واکی‌تاکی‌های جفتی و خانوادگی با دکمه دوگانه PTT و طراحی ارگونومیک عرضه می‌کند.",
    descEn:
      "Midland focuses on effortless usability and outdoor safety, offering PMR446 twin packs with dual-PTT ergonomics for travel and family adventures.",
    descAr:
      "تركز ميدلاند على سهولة الاستخدام وسلامة الرحلات، وتقدم أجهزة زوجية بمعيار PMR446 للرحلات والعائلات.",
    specialty: "PMR446 License-Free",
    founded: "1959",
  },
  {
    slug: "tanin-tyt",
    name: "Tanin / TYT",
    originFa: "آسیا",
    originEn: "Asia",
    originAr: "آسيا",
    taglineFa: "لوازم جانبی تخصصی، باتری‌های اورجینال و توان بالا",
    taglineEn: "Original Battery Packs, Accessories & High-Power RF",
    taglineAr: "بطاريات أصلية وملحقات متخصصة وقدرة إرسال عالية",
    descFa:
      "تامین‌کننده باتری‌های لیتیوم-یون اورجینال طنین، آنتن‌های گین بالا و مدل‌های پرتوان TYT برای پایداری طولانی‌مدت ارتباطات میدانی.",
    descEn:
      "Original Tanin Li-ion battery packs, covert earpieces, high-gain SMA antennas, and high-power TYT handhelds for uninterrupted field operations.",
    descAr:
      "مزود بطاريات الليثيوم الأصلية من طنين وهوائيات عالية الكسب وأجهزة TYT عالية القدرة للعمل الميداني المستمر.",
    specialty: "Batteries & High-Power",
    founded: "2006",
  },
];

export const CATEGORIES: CategoryMeta[] = [
  {
    slug: "handheld",
    nameFa: "بی‌سیم دستی",
    nameEn: "Handheld Radios",
    nameAr: "أجهزة يدوية",
    descFa: "تجهیزات دستی خوش‌دست و قابل حمل برای ارتباط سریع در پروژه‌ها، فروشگاه‌ها و عملیات میدانی.",
    descEn: "Portable handheld two-way radios built for agile team coordination across sites, retail, and field operations.",
    descAr: "أجهزة اتصال يدوية محمولة للتنسيق السريع في المشاريع والمتاجر والعمليات الميدانية.",
    freqLabel: "UHF 400–470 MHz",
    terrain: "urban",
    accent: "amber",
  },
  {
    slug: "professional",
    nameFa: "بی‌سیم حرفه‌ای",
    nameEn: "Professional Radios",
    nameAr: "أجهزة احترافية",
    descFa: "فرستنده‌گیرنده‌های صنعتی با توان خروجی واقعی، کدگذاری پیشرفته و پایداری در شیفت‌های طولانی.",
    descEn: "Industrial transceivers featuring true RF output, CTCSS/DCS privacy coding, and multi-shift endurance.",
    descAr: "أجهزة إرسال واستقبال صناعية بقدرة حقيقية وتشفير متقدم وثبات في نوبات العمل الطويلة.",
    freqLabel: "VHF / UHF 5W–15W",
    terrain: "industrial",
    accent: "amber",
  },
  {
    slug: "dmr",
    nameFa: "دیجیتال DMR",
    nameEn: "Digital DMR",
    nameAr: "ديجيتال DMR",
    descFa: "فناوری دیجیتال TDMA با صدای شفاف بدون نویز، پیام متنی، رمزنگاری و تماس گروهی هوشمند.",
    descEn: "TDMA digital voice clarity with active noise suppression, text messaging, encryption, and smart group calling.",
    descAr: "تقنية TDMA الرقمية بصوت نقي خالٍ من الضوضاء ورسائل نصية وتشفير ومكالمات جماعية.",
    freqLabel: "DMR Tier II",
    terrain: "industrial",
    accent: "emerald",
  },
  {
    slug: "vehicle",
    nameFa: "بی‌سیم خودرویی",
    nameEn: "Vehicle Mobile Radios",
    nameAr: "أجهزة المركبات",
    descFa: "بی‌سیم‌های ثابت خودرویی با توان بالا و هیت‌سینک آلومینیومی برای پوشش مسافت‌های بین‌شهری و ناوگان.",
    descEn: "High-power vehicle-mounted mobile units with aluminum heatsink chassis for fleet logistics and highway range.",
    descAr: "أجهزة ثابتة للمركبات بقدرة عالية ومشتت حراري ألمنيوم لتغطية الأساطيل والمسافات الطويلة.",
    freqLabel: "VHF/UHF 25W–50W",
    terrain: "vehicle",
    accent: "amber",
  },
  {
    slug: "marine",
    nameFa: "بی‌سیم دریایی",
    nameEn: "Marine Radios",
    nameAr: "أجهزة بحرية",
    descFa: "رادیوهای شناور ضدآب با دسترسی مستقیم به کانال ۱۶ اضطراری و سیستم تخلیه آب برای قایق و کشتیرانی.",
    descEn: "Floating waterproof marine VHF radios with instant Channel 16 emergency lock and water-draining audio.",
    descAr: "أجهزة بحرية عائمة مقاومة للماء مع وصول مباشر لقناة الطوارئ 16 ونظام تصريف المياه.",
    freqLabel: "Marine VHF 156 MHz",
    terrain: "marine",
    accent: "ice",
  },
  {
    slug: "outdoor",
    nameFa: "ضدآب، کوهنوردی و سفر",
    nameEn: "Waterproof & Expedition",
    nameAr: "مقاومة للماء والتسلق",
    descFa: "مدل‌های مقاوم با استاندارد IP67، چراغ‌قوه اضطراری و باتری قدرتمند برای طبیعت‌گردی و کوهستان.",
    descEn: "IP67 ruggedized expedition radios with emergency torch and high-capacity cells for alpine ridges and trails.",
    descAr: "موديلات متينة بمعيار IP67 مع مصباح طوارئ وبطارية قوية للرحلات الجبلية والاستكشاف.",
    freqLabel: "Dual-Band / IP67",
    terrain: "alpine",
    accent: "emerald",
  },
  {
    slug: "license-free",
    nameFa: "خانوادگی و مجاز بدون مجوز",
    nameEn: "Family & License-Free",
    nameAr: "عائلية وبدون ترخيص",
    descFa: "واکی‌تاکی‌های اقتصادی، سبک و مجاز روی فرکانس‌های استاندارد بدون نیاز به پروانه تخصصی.",
    descEn: "Lightweight, compliant license-free walkie-talkies ready out of the box for family travel, retail, and events.",
    descAr: "أجهزة خفيفة الوزن ومتوافقة تعمل بدون الحاجة إلى ترخيص للرحلات العائلية والمتاجر والفعاليات.",
    freqLabel: "0.5W / PMR446",
    terrain: "compact",
    accent: "emerald",
  },
  {
    slug: "accessories",
    nameFa: "باتری و لوازم جانبی",
    nameEn: "Batteries & Accessories",
    nameAr: "البطاريات والملحقات",
    descFa: "باتری‌های لیتیوم-یون اورجینال، هندزفری بادیگاردی، آنتن‌های تقویتی و شارژرهای رومیزی اصلی.",
    descEn: "Original Li-ion battery packs, covert acoustic earpieces, high-gain SMA antennas, and rapid desktop chargers.",
    descAr: "بطاريات ليثيوم أصلية وسماعات سرية وهوائيات تقوية وشواحن مكتبية أصلية.",
    freqLabel: "Li-Ion / SMA / 2-Pin",
    terrain: "compact",
    accent: "amber",
  },
];

export function getBrandBySlug(slug: string) {
  return BRANDS.find((b) => b.slug === slug);
}

export function getCategoryBySlug(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug);
}
