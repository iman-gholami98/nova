import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, Headphones, ShieldCheck, X } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { ProductCard } from "../components/product-card";
import { StoreLayout } from "../components/store-layout";
import { useLocale } from "../lib/i18n";
import { productsOptions } from "../lib/shopify";
import { useShop } from "../stores/shop";

export interface ShopSearch {
  q?: string | undefined;
  category?: string | undefined;
  brand?: string | undefined;
  sort?: "best" | "low" | "high" | "" | undefined;
  sale?: boolean | undefined;
  saved?: boolean | undefined;
  inStock?: boolean | undefined;
}

const VALID_SORTS = new Set(["best", "low", "high", ""]);

export const Route = createFileRoute("/shop")({
  validateSearch: (s: Record<string, unknown>): ShopSearch => ({
    q: typeof s["q"] === "string" ? s["q"].slice(0, 100) : undefined,
    category: typeof s["category"] === "string" ? s["category"] : undefined,
    brand: typeof s["brand"] === "string" ? s["brand"] : undefined,
    sort:
      typeof s["sort"] === "string" && VALID_SORTS.has(s["sort"])
        ? (s["sort"] as ShopSearch["sort"])
        : undefined,
    sale: s["sale"] === true || s["sale"] === "true" ? true : undefined,
    saved: s["saved"] === true || s["saved"] === "true" ? true : undefined,
    inStock: s["inStock"] === true || s["inStock"] === "true" ? true : undefined,
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsOptions()),
  head: () => ({
    meta: [
      { title: "فروشگاه تجهیزات امنیتی | NOVABEEN" },
      {
        name: "description",
        content: "جستجو و انتخاب دوربین مداربسته، دستگاه ضبط و تجهیزات شبکه.",
      },
      { property: "og:title", content: "NOVABEEN Store" },
      {
        property: "og:description",
        content: "Professional surveillance and networking equipment",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  errorComponent: () => (
    <StoreLayout>
      <div className="empty-state">
        {useShop.getState().english
          ? "Unable to load store. Please try again."
          : "بارگذاری فروشگاه ممکن نشد. لطفاً دوباره تلاش کنید."}
      </div>
    </StoreLayout>
  ),
  notFoundComponent: () => (
    <StoreLayout>
      <div className="empty-state">صفحه پیدا نشد</div>
    </StoreLayout>
  ),
  component: Shop,
});

function Shop() {
  const { data } = useSuspenseQuery(productsOptions());
  const filters = Route.useSearch();
  const navigate = Route.useNavigate();
  const { english: en, t } = useLocale();
  const wishlist = useShop((s) => s.wishlist);

  const q = filters.q ?? "";
  const category = filters.category ?? "";
  const brand = filters.brand ?? "";
  const sort = filters.sort ?? "";
  const sale = Boolean(filters.sale);
  const saved = Boolean(filters.saved);
  const inStock = Boolean(filters.inStock);

  const brands = Array.from(new Set(data.map((p) => p.vendor).filter(Boolean))).sort((a, b) =>
    a.localeCompare(b),
  );

  const items = data.filter((p) => {
    const matchesQuery =
      !q ||
      `${p.title} ${p.description} ${p.vendor} ${p.tags.join(" ")}`
        .toLowerCase()
        .includes(q.toLowerCase());
    const matchesCategory = !category || p.productType === category;
    const matchesBrand = !brand || p.vendor.toLowerCase() === brand.toLowerCase();
    const matchesSaved = !saved || wishlist.includes(p.id);
    const matchesSale =
      !sale ||
      p.variants.nodes.some(
        (v) => v.compareAtPrice && Number(v.compareAtPrice.amount) > Number(v.price.amount),
      );
    const matchesStock = !inStock || p.variants.nodes.some((v) => v.availableForSale);
    return (
      matchesQuery && matchesCategory && matchesBrand && matchesSaved && matchesSale && matchesStock
    );
  });

  if (sort === "low" || sort === "high") {
    items.sort(
      (a, b) =>
        (Number(a.variants.nodes[0]?.price.amount ?? 0) -
          Number(b.variants.nodes[0]?.price.amount ?? 0)) *
        (sort === "high" ? -1 : 1),
    );
  }

  const hasActiveFilters = Boolean(q || category || brand || sort || sale || saved || inStock);

  return (
    <StoreLayout>
      <main className="container shop-page">
        <div className="page-banner">
          <div>
            <span className="section-kicker">NOVABEEN COLLECTION</span>
            <h1>
              {saved
                ? t("علاقه‌مندی‌های شما", "Your wishlist")
                : t("تجهیزات حرفه‌ای، انتخاب هوشمندانه", "Explore professional equipment")}
            </h1>
            <p>
              {t(
                "مجموعه کامل دوربین‌های مداربسته، دستگاه‌های ضبط NVR، سوئیچ‌های PoE و هاردهای نظارتی با ضمانت اصالت.",
                "Complete catalog of IP cameras, NVR systems, PoE switches, and 24/7 surveillance storage with authenticity guarantee.",
              )}
            </p>
          </div>
          <div className="page-banner-badge">
            <ShieldCheck size={20} />
            <span>{t("ضمانت اصالت و مشاوره فنی", "Genuine Hardware · Expert Support")}</span>
          </div>
        </div>

        <div className="shop-controls">
          <input
            aria-label={t("جستجو در محصولات", "Filter products")}
            value={q}
            placeholder={t("نام محصول، مدل یا ویژگی...", "Search products...")}
            onChange={(e) =>
              void navigate({
                search: (prev) => ({
                  ...prev,
                  q: e.target.value || undefined,
                }),
                replace: true,
              })
            }
          />

          <select
            aria-label={t("دسته‌بندی", "Category")}
            value={category}
            onChange={(e) =>
              void navigate({
                search: (prev) => ({
                  ...prev,
                  category: e.target.value || undefined,
                }),
              })
            }
          >
            <option value="">{t("همه دسته‌بندی‌ها", "All categories")}</option>
            <option value="cameras">{t("دوربین مداربسته", "Cameras")}</option>
            <option value="recorders">{t("دستگاه ضبط", "Recorders")}</option>
            <option value="networking">{t("تجهیزات شبکه", "Networking")}</option>
            <option value="storage">{t("ذخیره‌سازی", "Storage")}</option>
          </select>

          <select
            aria-label={t("برند", "Brand")}
            value={brand}
            onChange={(e) =>
              void navigate({
                search: (prev) => ({
                  ...prev,
                  brand: e.target.value || undefined,
                }),
              })
            }
          >
            <option value="">{t("همه برندها", "All brands")}</option>
            {brands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <select
            aria-label={t("مرتب‌سازی", "Sort products")}
            value={sort}
            onChange={(e) =>
              void navigate({
                search: (prev) => ({
                  ...prev,
                  sort: (e.target.value as ShopSearch["sort"]) || undefined,
                }),
              })
            }
          >
            <option value="">{t("منتخب", "Featured")}</option>
            <option value="low">{t("قیمت: کم به زیاد", "Price: low to high")}</option>
            <option value="high">{t("قیمت: زیاد به کم", "Price: high to low")}</option>
          </select>

          <button
            type="button"
            className={inStock ? "toggle-pill active" : "toggle-pill"}
            aria-pressed={inStock}
            onClick={() =>
              void navigate({
                search: (prev) => ({
                  ...prev,
                  inStock: inStock ? undefined : true,
                }),
              })
            }
          >
            {t("فقط موجودها", "In stock only")}
          </button>

          <button
            type="button"
            className={sale ? "toggle-pill active" : "toggle-pill"}
            aria-pressed={sale}
            onClick={() =>
              void navigate({
                search: (prev) => ({
                  ...prev,
                  sale: sale ? undefined : true,
                }),
              })
            }
          >
            {t("پیشنهادهای ویژه", "Special offers")}
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              className="text-link"
              onClick={() => void navigate({ search: {} })}
            >
              {t("پاک کردن فیلترها", "Clear filters")}
            </button>
          )}
        </div>

        {(brand || sale || saved) && (
          <div className="filter-chips">
            {brand && (
              <button
                type="button"
                className="filter-chip"
                onClick={() =>
                  void navigate({
                    search: (prev) => ({ ...prev, brand: undefined }),
                  })
                }
              >
                {t("برند:", "Brand:")} {brand}
                <X size={13} />
              </button>
            )}
            {sale && (
              <button
                type="button"
                className="filter-chip"
                onClick={() =>
                  void navigate({
                    search: (prev) => ({ ...prev, sale: undefined }),
                  })
                }
              >
                {t("پیشنهادهای ویژه", "Special offers")}
                <X size={13} />
              </button>
            )}
            {saved && (
              <button
                type="button"
                className="filter-chip"
                onClick={() =>
                  void navigate({
                    search: (prev) => ({ ...prev, saved: undefined }),
                  })
                }
              >
                {t("علاقه‌مندی‌ها", "Wishlist")}
                <X size={13} />
              </button>
            )}
          </div>
        )}

        <p className="result-count">
          {items.length.toLocaleString(en ? "en-US" : "fa-IR")} {t("محصول", "products")}
        </p>

        <div className="product-grid">
          {items.map((p) => (
            <ProductCard product={p} key={p.id} />
          ))}
        </div>

        {!items.length && (
          <div className="empty-state">
            <h2>{t("محصولی پیدا نشد", "No products found")}</h2>
            <p>
              {t(
                "عبارت دیگری جستجو کنید یا فیلترها را پاک کنید.",
                "Try a different search or clear the filters.",
              )}
            </p>
          </div>
        )}

        <div className="page-cta-banner">
          <div>
            <span className="section-kicker">
              {t("مشاوره فنی رایگان", "FREE TECHNICAL CONSULTATION")}
            </span>
            <h2>
              {t(
                "برای انتخاب دوربین یا ظرفیت ضبط مطمئن نیستید؟",
                "Not sure which camera or NVR capacity fits your site?",
              )}
            </h2>
            <p>
              {t(
                "متخصصان نوابین متناسب با متراژ و نیاز امنیتی شما، تجهیزات دقیق را پیشنهاد می‌دهند.",
                "Our engineering team will recommend the exact hardware configuration for your coverage and retention needs.",
              )}
            </p>
          </div>
          <Link to="/contact" className="primary-button">
            <Headphones size={18} />
            {t("درخواست مشاوره", "Request guidance")}
            <ArrowLeft size={16} />
          </Link>
        </div>
      </main>
    </StoreLayout>
  );
}
