import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowUpLeft,
  BadgeCheck,
  Building2,
  Camera,
  ChevronLeft,
  ChevronRight,
  HardDrive,
  Headphones,
  Home,
  Network,
  Server,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { useEffect, useState } from "react";
import domeImg from "../assets/dome.png";
import heroImg from "../assets/hero.png";
import ptzImg from "../assets/ptz.png";
import switchImg from "../assets/switch.png";
import { Hardware3DStage } from "../components/hardware-3d-stage";
import { ProductCard } from "../components/product-card";
import { ScrollReveal } from "../components/scroll-reveal";
import { StoreLayout } from "../components/store-layout";
import { SystemConfigurator } from "../components/system-configurator";
import { categories } from "../lib/categories";
import { useLocale } from "../lib/i18n";
import { productsOptions } from "../lib/shopify";
import { useShop } from "../stores/shop";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(productsOptions()),
  head: () => ({
    meta: [
      { title: "نوابین | امنیت هوشمند، تکنولوژی پیشرفته" },
      {
        name: "description",
        content: "فروشگاه تخصصی نوابین؛ تجهیزات نظارت تصویری، دوربین مداربسته و شبکه.",
      },
      { property: "og:title", content: "NOVABEEN | امنیت هوشمند" },
      {
        property: "og:description",
        content: "تجهیزات حرفه‌ای نظارتی و شبکه",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: heroImg },
      { name: "twitter:image", content: heroImg },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  errorComponent: () => (
    <StoreLayout>
      <div className="container empty-state">
        {useShop.getState().english
          ? "The catalog could not load. Please refresh and try again."
          : "بارگذاری محصولات ممکن نشد. لطفاً صفحه را تازه‌سازی کنید."}
      </div>
    </StoreLayout>
  ),
  notFoundComponent: () => (
    <StoreLayout>
      <div className="empty-state">صفحه پیدا نشد</div>
    </StoreLayout>
  ),
  component: Index,
});

function Index() {
  const { data: products } = useSuspenseQuery(productsOptions());
  const { english: en, t } = useLocale();
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "" | "cameras" | "recorders" | "networking" | "storage"
  >("");

  const heroSlides = [
    {
      theme: "hero-theme-cobalt",
      image: heroImg,
      isFullBleed: true,
      kickerFa: "نسل جدید امنیت هوشمند",
      kickerEn: "THE NEXT GENERATION OF SMART SECURITY",
      titleTopFa: "امنیت هوشمندتر.",
      titleTopEn: "Smarter security.",
      titleAccentFa: "تکنولوژی پیشرفته‌تر.",
      titleAccentEn: "Advanced technology.",
      descFa: "راهکارهای حرفه‌ای نظارت تصویری و شبکه، برای دنیایی امن‌تر، هوشمندتر و متصل‌تر.",
      descEn:
        "Professional surveillance and networking solutions for a safer, smarter, more connected world.",
      ctaCategory: undefined as string | undefined,
      caption: "SMART SECURITY. CONNECTED.",
    },
    {
      theme: "hero-theme-cyan",
      image: domeImg,
      isFullBleed: false,
      kickerFa: "دقت بی‌نظیر در فضاهای داخلی",
      kickerEn: "AI DOME PRECISION SERIES",
      titleTopFa: "طراحی ظریف.",
      titleTopEn: "Refined optics.",
      titleAccentFa: "تشخیص هوشمند سوژه.",
      titleAccentEn: "Intelligent awareness.",
      descFa: "دوربین‌های دام ضدضربه IK10 با گستره دینامیکی بالا (WDR) برای دفاتر و فضاهای تجاری.",
      descEn:
        "Low-profile IK10 vandal-resistant domes with 120dB WDR built for modern offices and retail.",
      ctaCategory: "cameras",
      caption: "IK10 · 120DB WDR · AI MOTION.",
    },
    {
      theme: "hero-theme-indigo",
      image: ptzImg,
      isFullBleed: false,
      kickerFa: "پوشش ۳۶۰ درجه و زوم اپتیکال",
      kickerEn: "LONG-RANGE PTZ COMMAND",
      titleTopFa: "پوشش بدون نقطه کور.",
      titleTopEn: "Zero blindspots.",
      titleAccentFa: "کنترل کامل محوطه.",
      titleAccentEn: "Total perimeter control.",
      descFa: "دوربین‌های گردان پرسرعت با ردیابی خودکار و دید در شب برد بلند برای پروژه‌های بزرگ.",
      descEn:
        "High-speed PTZ cameras with continuous 360° pan, optical zoom, and auto-tracking precision.",
      ctaCategory: "cameras",
      caption: "360° ENDLESS PAN · 32X ZOOM.",
    },
    {
      theme: "hero-theme-emerald",
      image: switchImg,
      isFullBleed: false,
      kickerFa: "زیرساخت پایدار و ضبط مطمئن",
      kickerEn: "ENTERPRISE POE+ & STORAGE",
      titleTopFa: "اتصال قدرتمند.",
      titleTopEn: "Powerful foundation.",
      titleAccentFa: "ضبط بدون وقفه.",
      titleAccentEn: "Uninterrupted recording.",
      descFa: "سوئیچ‌های PoE+، دستگاه‌های ضبط NVR و هاردهای نظارتی طراحی‌شده برای عملکرد ۲۴ ساعته.",
      descEn:
        "PoE+ switches, NVR systems, and surveillance drives engineered for continuous 24/7 uptime.",
      ctaCategory: "networking",
      caption: "GIGABIT POE+ · 24/7 RELIABILITY.",
    },
  ];

  useEffect(() => {
    if (paused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setSlide((prev) => (prev + 1) % heroSlides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [paused, heroSlides.length]);

  const currentSlide = heroSlides[slide] ?? heroSlides[0]!;

  const tabProducts = (
    activeTab ? products.filter((p) => p.productType === activeTab) : products
  ).slice(0, 4);

  const categoryShowcases = [
    {
      id: "cameras",
      icon: Camera,
      kickerFa: "نظارت تصویری هوشمند",
      kickerEn: "SMART SURVEILLANCE",
      titleFa: "دوربین‌های مداربسته و تحت شبکه",
      titleEn: "IP, Dome & PTZ Cameras",
      descFa: "دوربین‌های بالت، دام و گردان با کیفیت تصویر بالا و دید در شب پیشرفته.",
      descEn: "High-definition bullet, dome, and PTZ cameras with intelligent night vision.",
    },
    {
      id: "recorders",
      icon: Server,
      kickerFa: "مدیریت و ثبت تصاویر",
      kickerEn: "CENTRAL RECORDING",
      titleFa: "دستگاه‌های ضبط NVR و DVR",
      titleEn: "NVR & DVR Systems",
      descFa: "ضبط پایدار، مدیریت چندکاناله و دسترسی سریع به آرشیو تصاویر.",
      descEn: "Reliable multi-channel recording with fast archive search and remote access.",
    },
    {
      id: "networking",
      icon: Network,
      kickerFa: "زیرساخت شبکه",
      kickerEn: "NETWORK INFRASTRUCTURE",
      titleFa: "سوئیچ‌های PoE و تجهیزات شبکه",
      titleEn: "PoE Switches & Networking",
      descFa: "تأمین برق و انتقال داده پایدار برای دوربین‌ها و سیستم‌های نظارتی.",
      descEn: "Stable power and high-throughput data connectivity for surveillance deployments.",
    },
    {
      id: "storage",
      icon: HardDrive,
      kickerFa: "ذخیره‌سازی ۲۴/۷",
      kickerEn: "CONTINUOUS STORAGE",
      titleFa: "هاردهای نظارتی تخصصی",
      titleEn: "Surveillance Storage",
      descFa: "طراحی‌شده برای ثبت شبانه‌روزی تصاویر با دوام و پایداری بالا.",
      descEn: "Engineered for 24/7 continuous video workloads and long-term reliability.",
    },
  ];

  const trustItems = [
    {
      icon: ShieldCheck,
      fa: "ضمانت اصالت کالا",
      en: "Guaranteed authenticity",
      sub: "تجهیزات اصلی با ضمانت معتبر",
      es: "Genuine hardware & warranty",
    },
    {
      icon: Headphones,
      fa: "مشاوره تخصصی",
      en: "Expert consultation",
      sub: "انتخاب راهکار مناسب پروژه شما",
      es: "Tailored engineering guidance",
    },
    {
      icon: Truck,
      fa: "خرید آسان و مطمئن",
      en: "Seamless checkout",
      sub: "پرداخت امن و ارسال سریع",
      es: "Secure checkout & fast dispatch",
    },
    {
      icon: BadgeCheck,
      fa: "تجهیزات حرفه‌ای",
      en: "Professional grade",
      sub: "طراحی‌شده برای عملکرد ۲۴/۷",
      es: "Built for 24/7 reliability",
    },
  ];

  const solutions = [
    {
      icon: Home,
      fa: "امنیت خانه",
      en: "Home security",
      desc: "آرامش خاطر، در هر لحظه",
    },
    {
      icon: Building2,
      fa: "دفتر و کسب‌وکار",
      en: "Office & business",
      desc: "نظارت دقیق بر آنچه مهم است",
    },
    {
      icon: Camera,
      fa: "فروشگاه و فضاهای تجاری",
      en: "Retail surveillance",
      desc: "امنیت هوشمند برای کسب‌وکار",
    },
    {
      icon: Network,
      fa: "پروژه‌های حرفه‌ای",
      en: "Professional projects",
      desc: "راهکارهای مقیاس‌پذیر و یکپارچه",
    },
  ];

  const brands = ["HIKVISION", "dahua", "UNIVIEW", "TP-Link", "Seagate", "Western Digital"];

  return (
    <StoreLayout>
      <main>
        <section
          className={`hero ${currentSlide.theme}`}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          aria-roledescription="carousel"
          aria-label={t("نمایشگر اصلی", "Featured showcase")}
        >
          {currentSlide.isFullBleed ? (
            <img
              key={`bg-${slide}`}
              className="hero-photo animate-hero-bg"
              src={currentSlide.image}
              width="1792"
              height="784"
              fetchPriority="high"
              alt={t(
                "دوربین‌های نظارتی حرفه‌ای در نورپردازی آبی",
                "Professional surveillance cameras in a blue-lit studio",
              )}
            />
          ) : (
            <div className="hero-spotlight-stage" key={`spot-${slide}`}>
              <img
                src={currentSlide.image}
                alt={t(currentSlide.titleTopFa, currentSlide.titleTopEn)}
                className="hero-spotlight-img"
              />
            </div>
          )}
          <div className="container hero-inner">
            <div className="hero-copy animate-fade-up" key={slide}>
              <div className="eyebrow">
                <span />
                {t(currentSlide.kickerFa, currentSlide.kickerEn)}
              </div>
              <h1>
                {t(currentSlide.titleTopFa, currentSlide.titleTopEn)}
                <br />
                <span>{t(currentSlide.titleAccentFa, currentSlide.titleAccentEn)}</span>
              </h1>
              <p>{t(currentSlide.descFa, currentSlide.descEn)}</p>
              <div className="hero-buttons">
                <Link
                  to="/shop"
                  search={currentSlide.ctaCategory ? { category: currentSlide.ctaCategory } : {}}
                  className="primary-button"
                >
                  {t("کاوش محصولات", "Explore products")}
                  <ArrowLeft size={18} />
                </Link>
                <Link to="/shop" search={{ sort: "best" }} className="outline-button">
                  {t("مشاهده محصولات منتخب", "View featured products")}
                  <ArrowLeft size={17} />
                </Link>
              </div>
              <div className="hero-features">
                <span>
                  <ShieldCheck size={17} />
                  {t("ضمانت اصالت", "Genuine hardware")}
                </span>
                <span>
                  <Headphones size={17} />
                  {t("مشاوره تخصصی", "Expert guidance")}
                </span>
                <span>
                  <BadgeCheck size={17} />
                  {t("برندهای معتبر", "Trusted brands")}
                </span>
              </div>
            </div>
          </div>

          <div className="hero-grid-overlay" aria-hidden="true" />
          <div className="hero-glow" aria-hidden="true" />
          <div className="hero-hud" aria-hidden="true">
            <div className="hud-card hud-card-1">
              <Camera size={16} />
              <div>
                <strong dir="ltr">4K Ultra-HD</strong>
                <span>{t("دید در شب هوشمند", "Smart Night Vision")}</span>
              </div>
            </div>
            <div className="hud-card hud-card-2">
              <ShieldCheck size={16} />
              <div>
                <strong dir="ltr">IP67 · IK10</strong>
                <span>{t("مقاومت صنعتی", "Weatherproof Armor")}</span>
              </div>
            </div>
            <div className="hud-card hud-card-3">
              <Network size={16} />
              <div>
                <strong dir="ltr">PoE+ Gigabit</strong>
                <span>{t("پایداری ۲۴/۷", "24/7 Uptime Link")}</span>
              </div>
            </div>
          </div>

          <div className="hero-caption">
            <span className="live-dot" />
            <span>{currentSlide.caption}</span>
            <div className="hero-slide-controls">
              <button
                type="button"
                aria-label={t("اسلاید قبلی", "Previous slide")}
                onClick={() =>
                  setSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)
                }
              >
                <ChevronLeft size={13} />
              </button>
              <div className="hero-dot-nav" role="tablist">
                {heroSlides.map((s, idx) => (
                  <button
                    key={s.theme}
                    type="button"
                    role="tab"
                    aria-selected={idx === slide}
                    aria-label={`${t("اسلاید", "Slide")} ${idx + 1}`}
                    className={idx === slide ? "hero-dot active" : "hero-dot"}
                    onClick={() => setSlide(idx)}
                  />
                ))}
              </div>
              <span className="slide-label">
                0{slide + 1}
                <i className="slide-progress-track">
                  <b
                    key={`${slide}-${paused ? "p" : "r"}`}
                    className={paused ? "slide-progress-fill paused" : "slide-progress-fill"}
                  />
                </i>
                0{heroSlides.length}
              </span>
              <button
                type="button"
                aria-label={t("اسلاید بعدی", "Next slide")}
                onClick={() => setSlide((prev) => (prev + 1) % heroSlides.length)}
              >
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        </section>

        <div className="signal-ticker" aria-hidden="true" dir="ltr">
          <div className="signal-ticker-track">
            {[0, 1].map((dup) => (
              <div key={dup} className="signal-ticker-group">
                <span>4K ULTRA-HD</span>
                <i>•</i>
                <span>IP67 WEATHERPROOF</span>
                <i>•</i>
                <span>24/7 CONTINUOUS NVR</span>
                <i>•</i>
                <span>GIGABIT POE+</span>
                <i>•</i>
                <span>H.265+ SMART CODEC</span>
                <i>•</i>
                <span>AI MOTION DETECTION</span>
                <i>•</i>
                <span>IK10 VANDAL-PROOF</span>
                <i>•</i>
                <span>AUTHENTICITY GUARANTEED</span>
                <i>•</i>
              </div>
            ))}
          </div>
        </div>

        <ScrollReveal variant="up">
          <section className="trust-strip container">
            {trustItems.map((item) => (
              <div key={item.en} className="trust-item">
                <span className="trust-icon-wrap">
                  <item.icon size={24} />
                </span>
                <span>
                  <strong>{en ? item.en : item.fa}</strong>
                  <small>{en ? item.es : item.sub}</small>
                </span>
              </div>
            ))}
          </section>
        </ScrollReveal>

        <ScrollReveal variant="flip">
          <section className="section container">
            <div className="section-heading">
              <div>
                <span className="section-kicker">
                  {t("هر نیاز، یک راهکار", "A SOLUTION FOR EVERY NEED")}
                </span>
                <h2>{t("دنیای تجهیزات امنیتی", "Explore our security essentials")}</h2>
              </div>
              <Link to="/shop" className="text-link">
                {t("همه دسته‌بندی‌ها", "All categories")}
                <ArrowLeft size={16} />
              </Link>
            </div>
            <div className="category-grid">
              {categories.map((c) => (
                <Link key={c.slug} to="/shop" search={{ category: c.id }} className="category-card">
                  <div className="category-photo">
                    <img
                      src={c.image}
                      width="512"
                      height="512"
                      loading="lazy"
                      alt={en ? c.en : c.fa}
                    />
                  </div>
                  <h3>{en ? c.en : c.fa}</h3>
                  <span>{en ? c.subEn : c.sub}</span>
                  <ArrowUpLeft className="category-arrow" size={17} />
                </Link>
              ))}
            </div>
          </section>
        </ScrollReveal>

        <ScrollReveal variant="tilt">
          <section className="section featured-section">
            <div className="container">
              <div className="section-heading">
                <div>
                  <span className="section-kicker">
                    {t("انتخاب‌های نوابین", "THE NOVABEEN SELECTION")}
                  </span>
                  <h2>
                    {t(
                      "تجهیزات منتخب، امنیت بی‌وقفه",
                      "Selected equipment. Uninterrupted security.",
                    )}
                  </h2>
                </div>
                <Link
                  to="/shop"
                  search={activeTab ? { category: activeTab } : {}}
                  className="text-link"
                >
                  {t("مشاهده همه محصولات", "View all products")}
                  <ArrowLeft size={16} />
                </Link>
              </div>
              <div className="product-tabs" role="tablist">
                {(
                  [
                    { id: "", fa: "همه محصولات", en: "All products" },
                    { id: "cameras", fa: "دوربین مداربسته", en: "Cameras" },
                    { id: "recorders", fa: "دستگاه ضبط", en: "Recorders" },
                    { id: "networking", fa: "تجهیزات شبکه", en: "Networking" },
                    { id: "storage", fa: "هارد نظارتی", en: "Storage" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id || "all"}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    className={activeTab === tab.id ? "tab-active" : undefined}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    {t(tab.fa, tab.en)}
                  </button>
                ))}
              </div>
              <div className="product-grid">
                {tabProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
              {tabProducts.length === 0 && (
                <div className="empty-state">
                  {t(
                    "در این دسته‌بندی محصولی ثبت نشده است.",
                    "No products found in this category.",
                  )}
                </div>
              )}
            </div>
          </section>
        </ScrollReveal>

        <ScrollReveal variant="flip">
          <section className="container promo-grid">
            <div className="promo-dark">
              <div className="promo-copy">
                <span className="section-kicker">
                  {t("یک تصویر، هزار جزئیات", "EVERY DETAIL MATTERS")}
                </span>
                <h2>
                  {t("هیچ لحظه‌ای", "Never miss")}
                  <br />
                  {t("از نگاه شما دور نماند.", "a single moment.")}
                </h2>
                <p>
                  {t(
                    "دوربین‌های هوشمند برای نظارتی دقیق‌تر.",
                    "Smart cameras. Sharper surveillance.",
                  )}
                </p>
                <Link to="/shop" search={{ category: "cameras" }} className="text-link">
                  {t("کشف دوربین‌ها", "Discover cameras")}
                  <ArrowLeft size={17} />
                </Link>
              </div>
              <img src={categories[1]?.image} alt="" width="350" height="350" loading="lazy" />
            </div>
            <div className="promo-light">
              <div className="promo-copy">
                <span className="section-kicker">
                  {t("اتصال قدرتمند، عملکرد پایدار", "POWERFUL CONNECTIONS")}
                </span>
                <h2>
                  {t("زیرساختی مطمئن", "A reliable foundation")}
                  <br />
                  {t("برای شبکه شما.", "for your network.")}
                </h2>
                <p>
                  {t(
                    "سوئیچ‌های PoE و تجهیزات حرفه‌ای شبکه.",
                    "PoE switches and professional networking.",
                  )}
                </p>
                <Link to="/shop" search={{ category: "networking" }} className="text-link">
                  {t("مشاهده تجهیزات شبکه", "Explore networking")}
                  <ArrowLeft size={17} />
                </Link>
              </div>
              <img src={switchImg} alt="" width="300" height="300" loading="lazy" />
            </div>
          </section>
        </ScrollReveal>

        <section className="container category-showcases">
          {categoryShowcases.map((cat, idx) => {
            const catItems = products.filter((p) => p.productType === cat.id).slice(0, 4);
            if (!catItems.length) return null;
            return (
              <ScrollReveal key={cat.id} variant={idx % 2 === 0 ? "tilt" : "flip"} delay={idx * 60}>
                <div className="category-showcase-block">
                  <div className="category-banner-bar">
                    <div className="category-banner-info">
                      <span className="category-banner-icon">
                        <cat.icon size={22} />
                      </span>
                      <div>
                        <span className="section-kicker">{t(cat.kickerFa, cat.kickerEn)}</span>
                        <h2>{t(cat.titleFa, cat.titleEn)}</h2>
                        <p>{t(cat.descFa, cat.descEn)}</p>
                      </div>
                    </div>
                    <Link to="/shop" search={{ category: cat.id }} className="primary-button">
                      {t("مشاهده همه", "Explore all")}
                      <ArrowLeft size={16} />
                    </Link>
                  </div>
                  <div className="product-grid">
                    {catItems.map((p) => (
                      <ProductCard key={p.id} product={p} />
                    ))}
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </section>

        <ScrollReveal variant="blur">
          <Hardware3DStage />
        </ScrollReveal>

        <ScrollReveal variant="scale">
          <section className="container bento-section">
            <div className="section-heading">
              <div>
                <span className="section-kicker">
                  {t("معماری نسل جدید", "NEXT-GEN ARCHITECTURE")}
                </span>
                <h2>
                  {t(
                    "مهندسی‌شده برای دید بی‌نقص و پایداری همیشگی",
                    "Engineered for total clarity and relentless uptime",
                  )}
                </h2>
              </div>
              <Link to="/solutions" className="text-link">
                {t("مشاهده راهکارها", "Explore solutions")}
                <ArrowLeft size={16} />
              </Link>
            </div>

            <div className="bento-grid">
              <Link
                to="/shop"
                search={{ category: "cameras" }}
                className="bento-card bento-large bento-dark"
              >
                <span className="hud-pill">
                  <Camera size={13} />
                  {t("بینایی هوشمند", "AI OPTICS")}
                </span>
                <h3>
                  {t(
                    "دید در شب رنگی با وضوح 4K و تشخیص هوشمند سوژه",
                    "4K color night vision with intelligent motion detection",
                  )}
                </h3>
                <p>
                  {t(
                    "ثبت جزئیات چهره و پلاک حتی در تاریکی مطلق با سنسورهای نسل جدید.",
                    "Capture critical detail in low light with wide dynamic range and low-noise sensors.",
                  )}
                </p>
                <span className="bento-cta">
                  {t("کاوش دوربین‌ها", "Explore cameras")}
                  <ArrowLeft size={15} />
                </span>
              </Link>

              <Link
                to="/shop"
                search={{ category: "networking" }}
                className="bento-card bento-tall bento-accent"
              >
                <span className="bento-icon-circle">
                  <Network size={22} />
                </span>
                <h3>{t("زیرساخت شبکه PoE+ بدون افت توان", "Zero-downtime PoE+ backbone")}</h3>
                <p>
                  {t(
                    "تأمین همزمان برق و داده گیگابیتی با مدیریت هوشمند پهنای باند.",
                    "Unified power and gigabit throughput built for dense camera arrays.",
                  )}
                </p>
                <span className="bento-stat-pill" dir="ltr">
                  1000 Mbps · PoE+
                </span>
              </Link>

              <Link to="/shop" search={{ category: "storage" }} className="bento-card bento-light">
                <HardDrive size={24} className="text-primary" />
                <h3>{t("ذخیره‌سازی شبانه‌روزی ۲۴/۷", "24/7 Continuous Storage")}</h3>
                <p>
                  {t(
                    "هاردهای تخصصی نظارتی با فشرده‌سازی H.265+ و دوام بالا.",
                    "High-endurance surveillance drives tuned for constant multi-stream writes.",
                  )}
                </p>
              </Link>

              <div className="bento-card bento-metrics">
                <div>
                  <strong dir="ltr">99.9%</strong>
                  <span>{t("پایداری ضبط", "Uptime SLA")}</span>
                </div>
                <div>
                  <strong dir="ltr">4K</strong>
                  <span>{t("وضوح تصویر", "Ultra-HD")}</span>
                </div>
                <div>
                  <strong dir="ltr">IP67</strong>
                  <span>{t("استاندارد محیطی", "Weatherproof")}</span>
                </div>
                <div>
                  <strong dir="ltr">H.265+</strong>
                  <span>{t("فشرده‌سازی هوشمند", "Smart Codec")}</span>
                </div>
              </div>
            </div>
          </section>
        </ScrollReveal>

        <ScrollReveal variant="flip" delay={80}>
          <section className="container">
            <SystemConfigurator />
          </section>
        </ScrollReveal>

        <ScrollReveal variant="scale">
          <section className="container">
            <div className="enterprise-banner">
              <div>
                <span className="section-kicker">
                  {t("راهکارهای یکپارچه سازمانی", "TURNKEY ENTERPRISE SYSTEMS")}
                </span>
                <h2>
                  {t(
                    "طراحی و تأمین تجهیزات برای پروژه‌های بزرگ و چندساختمانی",
                    "Engineered hardware packages for commercial & multi-site projects",
                  )}
                </h2>
                <p>
                  {t(
                    "از انتخاب دوربین و پهنای باند شبکه تا محاسبه ظرفیت ذخیره‌سازی و دستگاه ضبط، تیم مهندسی نوابین در کنار شماست.",
                    "From camera placement and PoE switching budgets to NVR capacity planning, our specialists help you build a zero-blindspot system.",
                  )}
                </p>
              </div>
              <div className="enterprise-banner-actions">
                <Link to="/contact" className="primary-button">
                  <Headphones size={18} />
                  {t("درخواست مشاوره پروژه", "Request project quote")}
                </Link>
                <Link to="/compare" className="outline-button">
                  {t("مقایسه مشخصات فنی", "Compare specifications")}
                </Link>
              </div>
            </div>
          </section>
        </ScrollReveal>

        <section className="brand-marquee-section">
          <div className="container">
            <span className="brand-marquee-label">
              {t(
                "دنیای تکنولوژی، با نام‌هایی که می‌شناسید",
                "EXPLORE THE WORLD OF LEADING TECHNOLOGY",
              )}
            </span>
          </div>
          <div className="brand-marquee" dir="ltr">
            <div className="brand-marquee-track">
              {[0, 1].map((dup) => (
                <div key={dup} className="brand-marquee-group">
                  {brands.map((brand) => (
                    <Link
                      key={`${dup}-${brand}`}
                      to="/shop"
                      search={{ brand }}
                      className="brand-pill-card"
                    >
                      {brand}
                    </Link>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        <ScrollReveal variant="flip">
          <section className="solution-section">
            <div className="container">
              <div className="section-heading">
                <div>
                  <span className="section-kicker">
                    {t("امنیت، متناسب با دنیای شما", "SECURITY THAT FITS YOUR WORLD")}
                  </span>
                  <h2>
                    {t("برای هر فضا، یک راهکار هوشمند", "A smarter solution for every space")}
                  </h2>
                </div>
              </div>
              <div className="solution-grid">
                {solutions.map((s) => (
                  <Link key={s.en} to="/contact" className="solution-card">
                    <s.icon size={28} />
                    <h3>{en ? s.en : s.fa}</h3>
                    <p>{en ? "Find a solution tailored to your needs" : s.desc}</p>
                    <ArrowLeft size={18} />
                  </Link>
                ))}
              </div>
            </div>
          </section>
        </ScrollReveal>

        <ScrollReveal variant="blur">
          <section className="container">
            <div className="consultation-bold">
              <div>
                <span className="section-kicker">
                  {t("با اطمینان انتخاب کنید", "CHOOSE WITH CONFIDENCE")}
                </span>
                <h2>
                  {t(
                    "برای انتخاب تجهیزات، راهنمایی می‌خواهید؟",
                    "Need help choosing your equipment?",
                  )}
                </h2>
                <p>
                  {t(
                    "نیازهای پروژه خود را با تیم مهندسی ما در میان بگذارید تا دقیق‌ترین راهکار را دریافت کنید.",
                    "Share your project requirements with our engineering team for a tailored recommendation.",
                  )}
                </p>
              </div>
              <div className="enterprise-banner-actions">
                <Link to="/contact" className="primary-button">
                  <Headphones size={20} />
                  {t("درخواست مشاوره", "Request guidance")}
                  <ArrowLeft size={18} />
                </Link>
                <Link to="/solutions" className="outline-button">
                  {t("محاسبه‌گر هوشمند", "System calculator")}
                </Link>
              </div>
            </div>
          </section>
        </ScrollReveal>
      </main>
    </StoreLayout>
  );
}
