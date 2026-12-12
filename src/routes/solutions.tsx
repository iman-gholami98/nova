import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Headphones,
  Home,
  ShieldCheck,
  Store,
  Warehouse,
} from "lucide-react";
import { StoreLayout } from "../components/store-layout";
import { SystemConfigurator } from "../components/system-configurator";
import { useLocale } from "../lib/i18n";

export const Route = createFileRoute("/solutions")({
  head: () => ({
    meta: [
      { title: "راهکارهای امنیتی و مهندسی | NOVABEEN" },
      {
        name: "description",
        content:
          "طراحی و پیکربندی هوشمند سیستم‌های نظارت تصویری برای خانه، دفتر کار، فروشگاه و پروژه‌های صنعتی.",
      },
      { property: "og:title", content: "NOVABEEN Security Solutions" },
      {
        property: "og:description",
        content: "Turnkey surveillance architectures & interactive system sizing",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Solutions,
});

function Solutions() {
  const { english: en, t } = useLocale();

  const blueprints = [
    {
      icon: Home,
      titleFa: "امنیت هوشمند خانه و ویلا",
      titleEn: "Residential & Villa Security",
      descFa:
        "پوشش کامل ورودی‌ها، حیاط و پارکینگ با دوربین‌های دید در شب رنگی و دسترسی لحظه‌ای روی موبایل.",
      descEn:
        "Full perimeter coverage with color night vision, motion alerts, and encrypted mobile viewing.",
      specsFa: ["۴ تا ۸ دوربین دام/بالت", "ضبط ۲ تا ۴ هفته", "مقاوم در برابر باران IP67"],
      specsEn: ["4–8 Dome/Bullet Cameras", "14–30 Day Retention", "IP67 Weatherproof"],
      category: "cameras",
    },
    {
      icon: Building2,
      titleFa: "دفاتر کار و شرکت‌ها",
      titleEn: "Corporate Offices & Studios",
      descFa: "معماری مرتب با سوئیچ‌های PoE، دوربین‌های دام ظریف سقفی و مدیریت مرکزی تصاویر.",
      descEn:
        "Clean PoE cabling architecture, low-profile ceiling domes, and centralized multi-floor NVR control.",
      specsFa: ["۸ تا ۱۶ کانال NVR", "سوئیچ PoE+ گیگابیتی", "تشخیص هوشمند حرکت"],
      specsEn: ["8–16 Channel NVR", "Gigabit PoE+ Switch", "Smart Motion Detection"],
      category: "networking",
    },
    {
      icon: Store,
      titleFa: "فروشگاه‌ها و مراکز تجاری",
      titleEn: "Retail & Commercial Spaces",
      descFa: "نظارت دقیق بر صندوق، راهروها و انبار با وضوح بالا برای ثبت جزئیات و کاهش خسارت.",
      descEn:
        "High-detail coverage over POS counters, aisles, and backrooms for loss prevention and safety.",
      specsFa: ["وضوح 4K روی صندوق", "زاویه دید عریض", "آرشیو ۳۰ تا ۶۰ روز"],
      specsEn: ["4K Detail at POS", "Wide-Angle Coverage", "30–60 Day Archive"],
      category: "recorders",
    },
    {
      icon: Warehouse,
      titleFa: "انبارها و سایت‌های صنعتی",
      titleEn: "Industrial & Warehousing",
      descFa:
        "ترکیب دوربین‌های گردان PTZ، بدنه ضدضربه و هاردهای نظارتی ۲۴/۷ برای پوشش فضاهای وسیع.",
      descEn:
        "Long-range PTZ optics, rugged housings, and 24/7 surveillance storage for expansive environments.",
      specsFa: ["دوربین‌های PTZ زوم بالا", "هارد نظارتی شبانه‌روزی", "پشتیبانی چندسایتی"],
      specsEn: ["Long-Range PTZ", "24/7 Surveillance Drives", "Multi-Site Ready"],
      category: "storage",
    },
  ];

  return (
    <StoreLayout>
      <main className="container shop-page">
        <div className="page-banner solutions-hero-banner">
          <div>
            <span className="section-kicker">
              {t("معماری امنیت هوشمند", "ENGINEERED SECURITY ARCHITECTURES")}
            </span>
            <h1>
              {t(
                "طراحی حرفه‌ای، متناسب با مقیاس و حساسیت پروژه شما",
                "Purpose-built security architectures for every environment",
              )}
            </h1>
            <p>
              {t(
                "الگوهای آماده استقرار را بررسی کنید یا با محاسبه‌گر هوشمند زیر، ظرفیت دقیق سیستم نظارت تصویری خود را برآورد نمایید.",
                "Explore proven deployment blueprints or use our interactive architect below to calculate your exact hardware specifications.",
              )}
            </p>
          </div>
          <div className="page-banner-badge">
            <ShieldCheck size={20} />
            <span>{t("استاندارد سازمانی ۲۴/۷", "24/7 Enterprise Standard")}</span>
          </div>
        </div>

        <section className="blueprints-grid">
          {blueprints.map((bp) => (
            <article key={bp.titleEn} className="blueprint-card">
              <div className="blueprint-icon">
                <bp.icon size={26} />
              </div>
              <h2>{en ? bp.titleEn : bp.titleFa}</h2>
              <p>{en ? bp.descEn : bp.descFa}</p>
              <ul className="blueprint-specs">
                {(en ? bp.specsEn : bp.specsFa).map((spec) => (
                  <li key={spec}>
                    <CheckCircle2 size={15} />
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
              <div className="blueprint-actions">
                <Link to="/shop" search={{ category: bp.category }} className="text-link">
                  {t("مشاهده تجهیزات مرتبط", "Explore hardware")}
                  <ArrowLeft size={15} />
                </Link>
              </div>
            </article>
          ))}
        </section>

        <section className="mt-12">
          <SystemConfigurator />
        </section>

        <div className="page-cta-banner">
          <div>
            <span className="section-kicker">{t("طراحی اختصاصی", "CUSTOM SITE DESIGN")}</span>
            <h2>
              {t(
                "نقشه فضا یا لیست نیازهای پروژه خود را دارید؟",
                "Already have a floor plan or equipment checklist?",
              )}
            </h2>
            <p>
              {t(
                "آن را با تیم مهندسی فروش نوابین در میان بگذارید تا پیش‌فاکتور دقیق و پیشنهاد فنی دریافت کنید.",
                "Share your requirements with our engineering team for a tailored bill of materials and quote.",
              )}
            </p>
          </div>
          <Link to="/contact" className="primary-button">
            <Headphones size={18} />
            {t("ارسال درخواست پروژه", "Request engineering review")}
            <ArrowLeft size={16} />
          </Link>
        </div>
      </main>
    </StoreLayout>
  );
}
